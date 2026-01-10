import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';

interface GpsPosition {
    lat: number;
    lng: number;
}

const MapCenterUpdater = ({ position }: { position: GpsPosition }) => {
    const map = useMap();
    useEffect(() => {
        map.setView([position.lat, position.lng], map.getZoom());
    }, [position, map]);
    return null;
};

const WalkGpsFeature = () => {
    const [isWalking, setIsWalking] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [elapsedTime, setElapsedTime] = useState(0);
    const [pathPoints, setPathPoints] = useState<[number, number][]>([]);
    const [currentPosition, setCurrentPosition] = useState<GpsPosition>({ lat: 37.5665, lng: 126.978 });
    const intervalRef = useRef<number | null>(null);
    const timerRef = useRef<number | null>(null);

    const startWalk = () => {
        setIsWalking(true);
        setIsPaused(false);
        setElapsedTime(0);
        setPathPoints([[currentPosition.lat, currentPosition.lng]]);
        timerRef.current = window.setInterval(() => setElapsedTime(t => t + 1), 1000);
        intervalRef.current = window.setInterval(() => {
            setCurrentPosition(pos => {
                const newPos = { lat: pos.lat + (Math.random() - 0.5) * 0.001, lng: pos.lng + (Math.random() - 0.5) * 0.001 };
                setPathPoints(path => [...path, [newPos.lat, newPos.lng]]);
                return newPos;
            });
        }, 3000);
    };

    const pauseWalk = () => {
        setIsPaused(true);
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (timerRef.current) clearInterval(timerRef.current);
    };

    const resumeWalk = () => {
        setIsPaused(false);
        timerRef.current = window.setInterval(() => setElapsedTime(t => t + 1), 1000);
        intervalRef.current = window.setInterval(() => {
            setCurrentPosition(pos => {
                const newPos = { lat: pos.lat + (Math.random() - 0.5) * 0.001, lng: pos.lng + (Math.random() - 0.5) * 0.001 };
                setPathPoints(path => [...path, [newPos.lat, newPos.lng]]);
                return newPos;
            });
        }, 3000);
    };

    const endWalk = () => {
        setIsWalking(false);
        setIsPaused(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (timerRef.current) clearInterval(timerRef.current);
        alert(`산책 종료!\n시간: ${Math.floor(elapsedTime / 60)}분 ${elapsedTime % 60}초\n경로 포인트: ${pathPoints.length}개`);
    };

    useEffect(() => () => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        if (timerRef.current) clearInterval(timerRef.current);
    }, []);

    const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

    const dogIcon = L.divIcon({ className: 'dog-marker', html: '<div style="font-size:24px">🐕</div>', iconSize: [32, 32], iconAnchor: [16, 16] });

    return (
        <div className="space-y-4">
            <div className="bg-white rounded-xl border p-4">
                <h3 className="text-lg font-semibold mb-4">🗺️ 산책 GPS 트래킹</h3>
                <div className="h-64 rounded-lg overflow-hidden mb-4">
                    <MapContainer center={[currentPosition.lat, currentPosition.lng]} zoom={16} style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <MapCenterUpdater position={currentPosition} />
                        {pathPoints.length > 1 && <Polyline positions={pathPoints} color="blue" />}
                        <Marker position={[currentPosition.lat, currentPosition.lng]} icon={dogIcon} />
                    </MapContainer>
                </div>
                <div className="text-center mb-4">
                    <p className="text-3xl font-bold">{formatTime(elapsedTime)}</p>
                    <p className="text-sm text-slate-500">경과 시간</p>
                </div>
                <div className="flex gap-2">
                    {!isWalking ? (
                        <button onClick={startWalk} className="flex-1 py-3 bg-green-600 text-white rounded-lg">🚶 산책 시작</button>
                    ) : isPaused ? (
                        <>
                            <button onClick={resumeWalk} className="flex-1 py-3 bg-blue-600 text-white rounded-lg">▶️ 재개</button>
                            <button onClick={endWalk} className="flex-1 py-3 bg-red-600 text-white rounded-lg">⏹️ 종료</button>
                        </>
                    ) : (
                        <>
                            <button onClick={pauseWalk} className="flex-1 py-3 bg-yellow-600 text-white rounded-lg">⏸️ 일시정지</button>
                            <button onClick={endWalk} className="flex-1 py-3 bg-red-600 text-white rounded-lg">⏹️ 종료</button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default WalkGpsFeature;
