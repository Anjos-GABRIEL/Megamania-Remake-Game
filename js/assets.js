// Audio Context setup
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const Assets = {
    playLaser: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
        
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.start(now);
        osc.stop(now + 0.1);
    },

    playExplosion: () => {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const bufferSize = audioCtx.sampleRate * 0.3; // 0.3 seconds
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1; // White noise
        }

        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;

        // Create a lowpass filter to make it sound "crushing" / boomy
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;

        const gain = audioCtx.createGain();
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        const now = audioCtx.currentTime;
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

        noise.start(now);
    },

    playLevelUp: () => {
         if (audioCtx.state === 'suspended') audioCtx.resume();
         const osc = audioCtx.createOscillator();
         const gain = audioCtx.createGain();
         osc.type = 'sine';
         osc.connect(gain);
         gain.connect(audioCtx.destination);

         const now = audioCtx.currentTime;
         osc.frequency.setValueAtTime(440, now);
         osc.frequency.setValueAtTime(554, now + 0.1);
         osc.frequency.setValueAtTime(659, now + 0.2);
         osc.frequency.setValueAtTime(880, now + 0.3);
         
         gain.gain.setValueAtTime(0.2, now);
         gain.gain.linearRampToValueAtTime(0, now + 0.5);

         osc.start(now);
         osc.stop(now + 0.5);
    },

    // Pixel art shapes. 1 means pixel is filled.
    sprites: {
        player: [
            [0,0,0,1,0,0,0],
            [0,0,1,1,1,0,0],
            [0,1,1,1,1,1,0],
            [1,1,0,1,0,1,1],
            [1,0,0,1,0,0,1]
        ],
        rocket: [
            [0,0,1,0,0],
            [0,1,1,1,0],
            [0,1,1,1,0],
            [1,0,1,0,1]
        ],
        satellite: [
            [1,0,1,0,1],
            [1,1,1,1,1],
            [0,0,1,0,0],
            [0,1,1,1,0]
        ],
        asteroid: [
            [0,1,1,0],
            [1,1,1,1],
            [1,0,1,1],
            [0,1,1,0]
        ],
        planet: [
            [0,1,1,1,0],
            [1,1,0,1,1],
            [1,1,1,1,1],
            [0,1,1,1,0]
        ],
        ufo: [
            [0,0,1,1,0,0],
            [0,1,1,1,1,0],
            [1,1,0,0,1,1],
            [0,1,1,1,1,0]
        ]
    },

    drawSprite: (ctx, type, x, y, width, height, color) => {
        const sprite = Assets.sprites[type] || Assets.sprites.player;
        const rows = sprite.length;
        const cols = sprite[0].length;
        const pWidth = width / cols;
        const pHeight = height / rows;

        ctx.fillStyle = color;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                if (sprite[r][c]) {
                    ctx.fillRect(Math.floor(x + c * pWidth), Math.floor(y + r * pHeight), Math.ceil(pWidth), Math.ceil(pHeight));
                }
            }
        }
    }
};
