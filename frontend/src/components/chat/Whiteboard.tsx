import { useRef, useEffect, useState, useCallback } from 'react';
import {
    Pencil, Eraser, Square, Circle, Minus, Type, Undo2, Trash2, Download,
    Palette, X, Users
} from 'lucide-react';
import { useBrandStore } from '../../store/useBrandStore';

interface DrawingData {
    id: string;
    tool: 'pen' | 'eraser' | 'line' | 'rect' | 'circle' | 'text';
    color: string;
    width: number;
    points: { x: number; y: number }[];
    text?: string;
    userId: string;
    userName: string;
}

interface WhiteboardProps {
    roomId: string;
    socket: any;
    userId: string;
    userName: string;
    onClose: () => void;
}

const COLORS = ['#000000', '#EF4444', '#F97316', '#EAB308', '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#FFFFFF'];
const WIDTHS = [2, 4, 8, 12, 20];

export default function Whiteboard({ roomId, socket, userId, userName, onClose }: WhiteboardProps) {
    const { primaryColor } = useBrandStore();
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const [tool, setTool] = useState<'pen' | 'eraser' | 'line' | 'rect' | 'circle' | 'text'>('pen');
    const [color, setColor] = useState('#000000');
    const [lineWidth, setLineWidth] = useState(4);
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawings, setDrawings] = useState<DrawingData[]>([]);
    const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);
    const [showColorPicker, setShowColorPicker] = useState(false);
    const [showWidthPicker, setShowWidthPicker] = useState(false);
    const [participants, setParticipants] = useState<string[]>([]);

    // Initialize socket listeners
    useEffect(() => {
        if (!socket) return;

        socket.emit('whiteboard_join', roomId);

        socket.on('whiteboard_init', (data: { roomId: string; drawings: DrawingData[] }) => {
            if (data.roomId === roomId) {
                setDrawings(data.drawings);
            }
        });

        socket.on('whiteboard_draw', (data: { roomId: string; drawing: DrawingData }) => {
            if (data.roomId === roomId) {
                setDrawings(prev => [...prev, data.drawing]);
            }
        });

        socket.on('whiteboard_undo', (data: { roomId: string; drawingId: string }) => {
            if (data.roomId === roomId) {
                setDrawings(prev => prev.filter(d => d.id !== data.drawingId));
            }
        });

        socket.on('whiteboard_clear', (data: { roomId: string }) => {
            if (data.roomId === roomId) {
                setDrawings([]);
            }
        });

        return () => {
            socket.emit('whiteboard_leave', roomId);
            socket.off('whiteboard_init');
            socket.off('whiteboard_draw');
            socket.off('whiteboard_undo');
            socket.off('whiteboard_clear');
        };
    }, [socket, roomId]);

    // Redraw canvas when drawings change
    useEffect(() => {
        redrawCanvas();
    }, [drawings]);

    const redrawCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawings.forEach(drawing => {
            drawShape(ctx, drawing);
        });
    }, [drawings]);

    const drawShape = (ctx: CanvasRenderingContext2D, drawing: DrawingData) => {
        if (drawing.points.length === 0) return;

        ctx.strokeStyle = drawing.tool === 'eraser' ? '#FFFFFF' : drawing.color;
        ctx.lineWidth = drawing.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        switch (drawing.tool) {
            case 'pen':
            case 'eraser':
                ctx.beginPath();
                ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
                drawing.points.forEach(point => {
                    ctx.lineTo(point.x, point.y);
                });
                ctx.stroke();
                break;

            case 'line':
                if (drawing.points.length >= 2) {
                    ctx.beginPath();
                    ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
                    ctx.lineTo(drawing.points[drawing.points.length - 1].x, drawing.points[drawing.points.length - 1].y);
                    ctx.stroke();
                }
                break;

            case 'rect':
                if (drawing.points.length >= 2) {
                    const start = drawing.points[0];
                    const end = drawing.points[drawing.points.length - 1];
                    ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
                }
                break;

            case 'circle':
                if (drawing.points.length >= 2) {
                    const start = drawing.points[0];
                    const end = drawing.points[drawing.points.length - 1];
                    const radius = Math.sqrt(Math.pow(end.x - start.x, 2) + Math.pow(end.y - start.y, 2));
                    ctx.beginPath();
                    ctx.arc(start.x, start.y, radius, 0, Math.PI * 2);
                    ctx.stroke();
                }
                break;

            case 'text':
                if (drawing.text && drawing.points.length > 0) {
                    ctx.fillStyle = drawing.color;
                    ctx.font = `${drawing.width * 4}px sans-serif`;
                    ctx.fillText(drawing.text, drawing.points[0].x, drawing.points[0].y);
                }
                break;
        }
    };

    const getMousePos = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
        };
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (tool === 'text') {
            const pos = getMousePos(e);
            const text = prompt('텍스트 입력:');
            if (text) {
                const drawing: DrawingData = {
                    id: '',
                    tool: 'text',
                    color,
                    width: lineWidth,
                    points: [pos],
                    text,
                    userId,
                    userName,
                };
                socket?.emit('whiteboard_draw', { roomId, drawing });
                setDrawings(prev => [...prev, { ...drawing, id: `local_${Date.now()}` }]);
            }
            return;
        }

        setIsDrawing(true);
        const pos = getMousePos(e);
        setCurrentPoints([pos]);
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDrawing) return;

        const pos = getMousePos(e);
        setCurrentPoints(prev => [...prev, pos]);

        // Draw current stroke
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!ctx || !canvas) return;

        redrawCanvas();

        // Draw current stroke
        ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (tool === 'pen' || tool === 'eraser') {
            ctx.beginPath();
            ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
            [...currentPoints, pos].forEach(p => ctx.lineTo(p.x, p.y));
            ctx.stroke();
        } else if (tool === 'line') {
            ctx.beginPath();
            ctx.moveTo(currentPoints[0].x, currentPoints[0].y);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else if (tool === 'rect') {
            ctx.strokeRect(currentPoints[0].x, currentPoints[0].y, pos.x - currentPoints[0].x, pos.y - currentPoints[0].y);
        } else if (tool === 'circle') {
            const radius = Math.sqrt(Math.pow(pos.x - currentPoints[0].x, 2) + Math.pow(pos.y - currentPoints[0].y, 2));
            ctx.beginPath();
            ctx.arc(currentPoints[0].x, currentPoints[0].y, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
    };

    const handleMouseUp = () => {
        if (!isDrawing || currentPoints.length === 0) return;

        setIsDrawing(false);

        const drawing: DrawingData = {
            id: '',
            tool,
            color,
            width: lineWidth,
            points: currentPoints,
            userId,
            userName,
        };

        socket?.emit('whiteboard_draw', { roomId, drawing });
        setDrawings(prev => [...prev, { ...drawing, id: `local_${Date.now()}` }]);
        setCurrentPoints([]);
    };

    const handleUndo = () => {
        socket?.emit('whiteboard_undo', { roomId });
        // Local undo
        setDrawings(prev => {
            for (let i = prev.length - 1; i >= 0; i--) {
                if (prev[i].userId === userId) {
                    return [...prev.slice(0, i), ...prev.slice(i + 1)];
                }
            }
            return prev;
        });
    };

    const handleClear = () => {
        if (confirm('그림판을 모두 지우시겠습니까?')) {
            socket?.emit('whiteboard_clear', { roomId });
            setDrawings([]);
        }
    };

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const link = document.createElement('a');
        link.download = `whiteboard_${roomId}_${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };

    const tools = [
        { id: 'pen', icon: Pencil, label: '펜' },
        { id: 'eraser', icon: Eraser, label: '지우개' },
        { id: 'line', icon: Minus, label: '직선' },
        { id: 'rect', icon: Square, label: '사각형' },
        { id: 'circle', icon: Circle, label: '원' },
        { id: 'text', icon: Type, label: '텍스트' },
    ] as const;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div ref={containerRef} className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white">
                            <Pencil className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800">협업 그림판</h3>
                            <p className="text-xs text-slate-500 flex items-center gap-1">
                                <Users className="w-3 h-3" /> 실시간 공유 중
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg">
                        <X className="w-5 h-5 text-slate-500" />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="p-3 border-b border-slate-200 flex items-center gap-2 flex-wrap">
                    {/* Tools */}
                    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                        {tools.map(t => (
                            <button
                                key={t.id}
                                onClick={() => setTool(t.id)}
                                className={`p-2 rounded-lg transition-colors ${tool === t.id ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                title={t.label}
                            >
                                <t.icon className="w-5 h-5" />
                            </button>
                        ))}
                    </div>

                    <div className="w-px h-8 bg-slate-200" />

                    {/* Color Picker */}
                    <div className="relative">
                        <button
                            onClick={() => setShowColorPicker(!showColorPicker)}
                            className="p-2 rounded-lg hover:bg-slate-100 flex items-center gap-2"
                        >
                            <div className="w-6 h-6 rounded-full border-2 border-slate-300" style={{ backgroundColor: color }} />
                            <Palette className="w-4 h-4 text-slate-500" />
                        </button>
                        {showColorPicker && (
                            <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-lg border border-slate-200 p-2 flex gap-1 z-10">
                                {COLORS.map(c => (
                                    <button
                                        key={c}
                                        onClick={() => { setColor(c); setShowColorPicker(false); }}
                                        className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-blue-500 scale-110' : 'border-slate-200'}`}
                                        style={{ backgroundColor: c }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Width Picker */}
                    <div className="relative">
                        <button
                            onClick={() => setShowWidthPicker(!showWidthPicker)}
                            className="p-2 rounded-lg hover:bg-slate-100 flex items-center gap-2"
                        >
                            <div className="w-6 h-6 flex items-center justify-center">
                                <div className="rounded-full bg-slate-600" style={{ width: lineWidth, height: lineWidth }} />
                            </div>
                        </button>
                        {showWidthPicker && (
                            <div className="absolute top-full mt-2 left-0 bg-white rounded-xl shadow-lg border border-slate-200 p-2 flex flex-col gap-2 z-10">
                                {WIDTHS.map(w => (
                                    <button
                                        key={w}
                                        onClick={() => { setLineWidth(w); setShowWidthPicker(false); }}
                                        className={`flex items-center gap-2 px-3 py-1 rounded-lg hover:bg-slate-100 ${lineWidth === w ? 'bg-blue-50' : ''}`}
                                    >
                                        <div className="w-8 flex justify-center">
                                            <div className="rounded-full bg-slate-600" style={{ width: w, height: w }} />
                                        </div>
                                        <span className="text-sm text-slate-600">{w}px</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex-1" />

                    {/* Actions */}
                    <button onClick={handleUndo} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500" title="실행취소">
                        <Undo2 className="w-5 h-5" />
                    </button>
                    <button onClick={handleClear} className="p-2 rounded-lg hover:bg-red-50 text-red-500" title="모두 지우기">
                        <Trash2 className="w-5 h-5" />
                    </button>
                    <button onClick={handleDownload} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500" title="다운로드">
                        <Download className="w-5 h-5" />
                    </button>
                </div>

                {/* Canvas */}
                <div className="flex-1 overflow-hidden bg-slate-100 p-4">
                    <canvas
                        ref={canvasRef}
                        width={800}
                        height={500}
                        className="bg-white rounded-lg shadow-inner cursor-crosshair mx-auto"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUp}
                        onMouseLeave={handleMouseUp}
                    />
                </div>
            </div>
        </div>
    );
}
