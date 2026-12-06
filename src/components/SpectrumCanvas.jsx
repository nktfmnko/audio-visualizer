import {useEffect, useRef, useState} from 'react';

function clearCanvas(ctx, width, height) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);
}

function drawBars(ctx, analyser, dataArray, width, height) {
    analyser.getByteFrequencyData(dataArray);
    const bufferLength = dataArray.length;
    const barWidth = (width / bufferLength) * 1.8;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * height;
        const hue = 200 + (i / bufferLength) * 120;
        ctx.fillStyle = `hsl(${hue}, 85%, 60%)`;
        ctx.fillRect(x, height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
    }
}

function drawWave(ctx, analyser, dataArray, width, height) {
    analyser.getByteTimeDomainData(dataArray);
    const bufferLength = dataArray.length;

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();

    const sliceWidth = width / (bufferLength - 1);
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
        const v = dataArray[i] / 128.0;
        const y = (v * height) / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += sliceWidth;
    }
    ctx.stroke();
}

const RENDERERS = {
    bars: drawBars,
    wave: drawWave,
};

export function SpectrumCanvas({analyser}) {
    const canvasRef = useRef(null);
    const [mode, setMode] = useState('bars');

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !analyser) return;

        const ctx = canvas.getContext('2d');
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const renderFrame = RENDERERS[mode] ?? drawBars;
        let animationId;

        function loop() {
            animationId = requestAnimationFrame(loop);
            const {width, height} = canvas;

            clearCanvas(ctx, width, height);
            renderFrame(ctx, analyser, dataArray, width, height);
        }

        loop();
        return () => cancelAnimationFrame(animationId);
    }, [analyser, mode]);

    return (
        <div className="panel">
            <div className="panel-header">
                <h3>Анализатор спектра</h3>
                <div className="mode-switch">
                    <button
                        className={mode === 'bars' ? 'active' : ''}
                        onClick={() => setMode('bars')}
                    >
                        Спектр
                    </button>
                    <button
                        className={mode === 'wave' ? 'active' : ''}
                        onClick={() => setMode('wave')}
                    >
                        Волна
                    </button>
                </div>
            </div>
            <canvas ref={canvasRef} width={640} height={220} className="spectrum-canvas"/>
        </div>
    );
}