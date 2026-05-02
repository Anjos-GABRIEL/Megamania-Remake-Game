class Entity {
    constructor(x, y, width, height, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.markedForDeletion = false;
    }

    checkCollision(other) {
        return (
            this.x < other.x + other.width &&
            this.x + this.width > other.x &&
            this.y < other.y + other.height &&
            this.y + this.height > other.y
        );
    }
}

class Player extends Entity {
    constructor(x, y) {
        super(x, y, 35, 25, 300); // 300 px per sec
        this.color = '#0ff';
        this.cooldown = 0;
        this.fireRate = 0.2; // seconds
    }

    update(dt, input, canvasWidth) {
        if (input.left) this.x -= this.speed * dt;
        if (input.right) this.x += this.speed * dt;

        // Boundaries
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > canvasWidth) this.x = canvasWidth - this.width;

        if (this.cooldown > 0) this.cooldown -= dt;
    }

    draw(ctx) {
        Assets.drawSprite(ctx, 'player', this.x, this.y, this.width, this.height, this.color);
    }

    shoot() {
        if (this.cooldown <= 0) {
            this.cooldown = this.fireRate;
            Assets.playLaser();
            return new Bullet(this.x + this.width / 2 - 2, this.y, -400, '#0f0', true); // Fast bullet up
        }
        return null;
    }
}

class Enemy extends Entity {
    constructor(x, y, type, speedMultiplier, movePattern) {
        super(x, y, 30, 30, 50 * speedMultiplier);
        this.type = type;
        this.movePattern = movePattern; // 'row' or 'zigzag'
        this.startX = x;
        this.time = 0;
        this.shootCooldown = Math.random() * 2 + 1; // 1 to 3 seconds

        // Colors per type
        const colors = {
            rocket: '#ff0',
            satellite: '#ccc',
            asteroid: '#888',
            planet: '#f0f',
            ufo: '#0f0'
        };
        this.color = colors[type] || '#fff';
    }

    update(dt, canvasWidth) {
        this.time += dt;
        this.y += this.speed * dt; // Move down

        if (this.movePattern === 'zigzag') {
            this.x = this.startX + Math.sin(this.time * 3) * 50;
        }

        this.shootCooldown -= dt;
    }

    draw(ctx) {
        Assets.drawSprite(ctx, this.type, this.x, this.y, this.width, this.height, this.color);
    }

    shoot() {
        if (this.shootCooldown <= 0) {
            this.shootCooldown = Math.random() * 3 + 2;
            return new Bullet(this.x + this.width / 2 - 2, this.y + this.height, 150, '#f00', false); // slow bullet down
        }
        return null;
    }
}

class Bullet extends Entity {
    constructor(x, y, velocityY, color, isPlayer) {
        super(x, y, 4, 10, 0);
        this.velocityY = velocityY;
        this.color = color;
        this.isPlayer = isPlayer;
    }

    update(dt) {
        this.y += this.velocityY * dt;
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}
