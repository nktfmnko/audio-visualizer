const WIDTH = 600;
const HEIGHT = 180;
const LABEL_AREA_HEIGHT = 24;
const MIN_FREQ = 20;
const MAX_FREQ = 20000;
const POINTS = 80;
const MAX_DB = 20;
const PADDING_Y = 12;

const FREQ_MARKERS = [
    {freq: 20, label: '20 Гц', anchor: 'start'},
    {freq: 150, label: '150 Гц (Bass)', anchor: 'middle'},
    {freq: 1000, label: '1 кГц (Mid)', anchor: 'middle'},
    {freq: 4000, label: '4 кГц (Treble)', anchor: 'middle'},
    {freq: 20000, label: '20 кГц', anchor: 'end'},
];

function createLogFrequencies(points, minFreq, maxFreq) {
    const freqs = new Float32Array(points);
    for (let i = 0; i < points; i++) {
        const ratio = i / (points - 1);
        freqs[i] = minFreq * Math.pow(maxFreq / minFreq, ratio);
    }
    return freqs;
}

function dbToSvgY(db) {
    const clampedDb = Math.max(-MAX_DB, Math.min(MAX_DB, db));
    const halfHeight = HEIGHT / 2;
    return halfHeight - (clampedDb / MAX_DB) * (halfHeight - PADDING_Y);
}

function freqToSvgX(freq) {
    const ratio = Math.log(freq / MIN_FREQ) / Math.log(MAX_FREQ / MIN_FREQ);
    return ratio * WIDTH;
}

function buildEqPath(dbValues) {
    const coords = Array.from(dbValues, (db, i) => {
        const x = (i / (POINTS - 1)) * WIDTH;
        const y = dbToSvgY(db);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return `M ${coords.join(' L ')}`;
}

const LOG_FREQS = createLogFrequencies(POINTS, MIN_FREQ, MAX_FREQ);
const FLAT_RESPONSE = new Float32Array(POINTS);

export function EqCurveSvg({engine, isEngineReady}) {
    const dbValues = isEngineReady
        ? engine.getFrequencyResponse(LOG_FREQS)
        : FLAT_RESPONSE;

    const pathData = buildEqPath(dbValues);

    return (
        <div className="panel">
            <h3>Кривая эквалайзера АЧХ</h3>
            <svg
                viewBox={`0 0 ${WIDTH} ${HEIGHT + LABEL_AREA_HEIGHT}`}
                className="eq-svg"
            >
                <line x1="0" y1={HEIGHT / 2} x2={WIDTH} y2={HEIGHT / 2} stroke="#334155" strokeDasharray="4 4"/>

                {FREQ_MARKERS.map(({freq, label, anchor}) => {
                    const x = freqToSvgX(freq);
                    return (
                        <g key={freq}>
                            <line x1={x} y1={0} x2={x} y2={HEIGHT} stroke="#1e293b" strokeDasharray="2 4"/>
                            <text x={x} y={HEIGHT + 16} textAnchor={anchor} fill="#94a3b8" fontSize="11">
                                {label}
                            </text>
                        </g>
                    );
                })}
                <path
                    d={pathData}
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
}