const PRESETS = {
    Flat: {eq: {bass: 0, mid: 0, treble: 0}, speed: 1.0, preservePitch: true},
    'Bass Boost': {eq: {bass: 10, mid: -2, treble: 2}, speed: 1.0, preservePitch: true},
    'Slowed Vibe': {eq: {bass: 5, mid: -1, treble: -2}, speed: 0.82, preservePitch: false},
    Nightcore: {eq: {bass: 2, mid: 2, treble: 6}, speed: 1.25, preservePitch: false},
};

const EQ_CONTROLS = [
    {key: 'bass', label: 'Басы (150 Гц)'},
    {key: 'mid', label: 'Середина (1 кГц)'},
    {key: 'treble', label: 'Верха (4 кГц)'},
];

function formatDb(value) {
    return `${value > 0 ? `+${value}` : value} дБ`;
}

function RangeSlider({label, valueText, min, max, step, value, onChange}) {
    return (
        <label className="slider-row">
            <span>{label}: {valueText}</span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
            />
        </label>
    );
}

export function AudioControls({
                                  eq,
                                  onEqChange,
                                  speed,
                                  onSpeedChange,
                                  preservePitch,
                                  onPreservePitchChange,
                              }) {
    function applyPreset(preset) {
        onEqChange(preset.eq);
        onSpeedChange(preset.speed);
        onPreservePitchChange(preset.preservePitch);
    }

    return (
        <div className="panel controls-grid">
            <div>
                <h3>Эквалайзер (дБ)</h3>
                {EQ_CONTROLS.map(({key, label}) => (
                    <RangeSlider
                        key={key}
                        label={label}
                        valueText={formatDb(eq[key])}
                        min={-15}
                        max={15}
                        step={1}
                        value={eq[key]}
                        onChange={(val) => onEqChange({...eq, [key]: val})}
                    />
                ))}
            </div>

            <div>
                <h3>Скорость и тональность</h3>
                <RangeSlider
                    label="Скорость"
                    valueText={`${speed.toFixed(2)}x`}
                    min={0.5}
                    max={1.5}
                    step={0.05}
                    value={speed}
                    onChange={onSpeedChange}
                />

                <label className="checkbox-row">
                    <input
                        type="checkbox"
                        checked={preservePitch}
                        onChange={(e) => onPreservePitchChange(e.target.checked)}
                    />
                    Сохранять тональность
                </label>

                <div className="presets-row">
                    {Object.entries(PRESETS).map(([name, preset]) => (
                        <button key={name} type="button" onClick={() => applyPreset(preset)}>
                            {name}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}