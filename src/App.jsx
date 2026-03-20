import React, { useState, useEffect, useRef } from 'react';

const ParkourRunner = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu');
  const [score, setScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [currentLevel, setCurrentLevel] = useState(1);
  const [timeOfDay, setTimeOfDay] = useState('DAY');

  // --- CONFIGURATION ---
  const CONFIG = {
    GRAVITY: 0.6,
    JUMP_FORCE: -12,
    START_SPEED: 3.5,
    MAX_SPEED: 18,
    SCORE_MILESTONE: 2000, // Increased from 500 - makes levels last longer
    SPAWN_BUFFER: 300,
  };

  const SYSTEM_MESSAGES = [
    "KEEP GOING", "NICE JUMP", "SMOOTH", 
    "FOCUS", "WATCH YOUR STEP"
  ];

  // --- OBSTACLE PATTERNS ---
  const PATTERNS = [
    // Level 1-5: Basic patterns (wider spacing)
    {
      name: 'Single Pipe',
      minLevel: 1,
      width: 400,
      obstacles: [{ type: 'pipe', x: 0, width: 50, height: 60 }],
      coins: [{ x: 200, y: 100 }]
    },
    {
      name: 'Double Barrier',
      minLevel: 1,
      width: 600,
      obstacles: [
        { type: 'barrier', x: 0, width: 60, height: 50 },
        { type: 'barrier', x: 300, width: 80, height: 70 }
      ],
      coins: [{ x: 150, y: 80 }, { x: 450, y: 100 }]
    },
    {
      name: 'Spike Trap',
      minLevel: 2,
      width: 500,
      obstacles: [
        { type: 'barrier', x: 0, width: 60, height: 40 },
        { type: 'spike', x: 200, width: 30, height: 30, onTop: true }
      ],
      coins: [{ x: 100, y: 80 }, { x: 350, y: 100 }]
    },
    // Level 3-7: Medium patterns
    {
      name: 'Staircase',
      minLevel: 3,
      width: 800,
      obstacles: [
        { type: 'barrier', x: 0, width: 80, height: 50 },
        { type: 'barrier', x: 200, width: 90, height: 80 },
        { type: 'barrier', x: 400, width: 100, height: 110 }
      ],
      coins: [{ x: 100, y: 80 }, { x: 300, y: 120 }, { x: 500, y: 150 }]
    },
    {
      name: 'Pipe Run',
      minLevel: 4,
      width: 700,
      obstacles: [
        { type: 'pipe', x: 0, width: 60, height: 60 },
        { type: 'pipe', x: 200, width: 60, height: 80 },
        { type: 'pipe', x: 400, width: 60, height: 100 }
      ],
      coins: [{ x: 100, y: 100 }, { x: 300, y: 120 }, { x: 500, y: 140 }]
    },
    // Level 8-12: Advanced patterns
    {
      name: 'Spike Field',
      minLevel: 8,
      width: 900,
      obstacles: [
        { type: 'spike', x: 0, width: 30, height: 30, onTop: true },
        { type: 'barrier', x: 150, width: 120, height: 100 },
        { type: 'spike', x: 350, width: 30, height: 30, onTop: true },
        { type: 'pipe', x: 500, width: 60, height: 70 }
      ],
      coins: [{ x: 75, y: 80 }, { x: 250, y: 140 }, { x: 425, y: 80 }, { x: 600, y: 110 }]
    },
    {
      name: 'Platform Gap',
      minLevel: 9,
      width: 800,
      obstacles: [
        { type: 'barrier', x: 0, width: 150, height: 90 },
        { type: 'barrier', x: 400, width: 150, height: 110 }
      ],
      coins: [{ x: 200, y: 150 }, { x: 600, y: 160 }]
    },
    // Level 13-17: Expert patterns
    {
      name: 'Triple Threat',
      minLevel: 13,
      width: 1000,
      obstacles: [
        { type: 'pipe', x: 0, width: 60, height: 90 },
        { type: 'spike', x: 200, width: 30, height: 30, onTop: true },
        { type: 'barrier', x: 350, width: 120, height: 130 },
        { type: 'pipe', x: 550, width: 60, height: 70 },
        { type: 'spike', x: 700, width: 30, height: 30, onTop: true }
      ],
      coins: [{ x: 100, y: 130 }, { x: 275, y: 80 }, { x: 475, y: 170 }, { x: 650, y: 110 }, { x: 800, y: 80 }]
    },
    {
      name: 'Mega Barrier',
      minLevel: 15,
      width: 600,
      obstacles: [{ type: 'barrier', x: 0, width: 200, height: 150 }],
      coins: [{ x: 100, y: 190 }, { x: 300, y: 190 }]
    }
  ];

  // Special obstacles for higher levels
  const SPECIAL_OBSTACLES = [
    {
      name: 'Moving Platform',
      minLevel: 18,
      width: 800,
      obstacles: [
        { type: 'moving', x: 0, width: 120, height: 50, speed: 1.5, direction: 1 },
        { type: 'barrier', x: 300, width: 100, height: 100 }
      ],
      coins: [{ x: 150, y: 90 }, { x: 400, y: 140 }]
    },
    {
      name: 'Breakable Blocks',
      minLevel: 20,
      width: 700,
      obstacles: [
        { type: 'breakable', x: 0, width: 70, height: 70 },
        { type: 'breakable', x: 150, width: 70, height: 70 },
        { type: 'spike', x: 300, width: 30, height: 30, onTop: true },
        { type: 'breakable', x: 450, width: 70, height: 70 }
      ],
      coins: [{ x: 75, y: 110 }, { x: 225, y: 110 }, { x: 525, y: 110 }]
    },
    {
      name: 'Bouncing Platform',
      minLevel: 22,
      width: 600,
      obstacles: [
        { type: 'barrier', x: 0, width: 100, height: 80 },
        { type: 'bouncing', x: 250, width: 80, height: 60, bouncePower: -15 },
        { type: 'barrier', x: 400, width: 100, height: 100 }
      ],
      coins: [{ x: 125, y: 120 }, { x: 325, y: 100 }, { x: 500, y: 140 }]
    }
  ];

  const gameRef = useRef({
    player: { 
      x: 100, y: 0, vy: 0, width: 30, height: 40, 
      isJumping: false, rotation: 0, isDucking: false, 
      jumpsRemaining: 2, onGround: false 
    },
    obstacles: [],
    projectiles: [],
    collectibles: [],
    messages: [],
    backgroundBuildings: [],
    midgroundBuildings: [],
    clouds: [],
    speed: CONFIG.START_SPEED,
    nextMilestone: CONFIG.SCORE_MILESTONE,
    score: 0,
    lives: 3,
    groundY: 0,
    animationId: null,
    particles: [],
    invincible: false,
    invincibleTimer: 0,
    frameCount: 0,
    levelProgress: 0 // Track progress within current level
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const game = gameRef.current;
    game.groundY = canvas.height - 80;

    // --- Calculate Speed Based on Level ---
    const calculateSpeed = (level) => {
      // Very slow progression from level 1-15 (smoother curve)
      if (level <= 15) {
        // Quadratic curve for smoother start
        const progress = (level - 1) / 14;
        return CONFIG.START_SPEED + progress * 2.5;
      }
      // Moderate progression from level 16-30
      else if (level <= 30) {
        const baseSpeed = CONFIG.START_SPEED + 2.5; // Speed at level 15
        const progress = (level - 15) / 15;
        return baseSpeed + progress * 4;
      }
      // Faster progression from level 31-50
      else if (level <= 50) {
        const baseSpeed = CONFIG.START_SPEED + 6.5; // Speed at level 30
        const progress = (level - 30) / 20;
        return baseSpeed + progress * 6;
      }
      // Maximum speed after level 50
      else {
        return CONFIG.MAX_SPEED;
      }
    };

    // --- Calculate Level Progress ---
    const calculateLevelProgress = () => {
      return Math.min(100, Math.floor((game.score / game.nextMilestone) * 100));
    };

    // --- INITIALIZERS ---
    const initBackground = () => {
      game.backgroundBuildings = [];
      game.midgroundBuildings = [];
      game.clouds = [];
      
      for (let i = 0; i < 8; i++) {
        game.backgroundBuildings.push({
          x: i * 150,
          width: 60 + Math.random() * 40,
          height: 100 + Math.random() * 100,
        });
      }
      for (let i = 0; i < 5; i++) {
        game.midgroundBuildings.push({
          x: i * 200,
          width: 70 + Math.random() * 50,
          height: 80 + Math.random() * 80,
        });
      }
      for (let i = 0; i < 5; i++) {
        game.clouds.push({
          x: Math.random() * canvas.width,
          y: 50 + Math.random() * 100,
          width: 60 + Math.random() * 40,
          speed: 0.2 + Math.random() * 0.3
        });
      }
    };

    const spawnParticles = (x, y, count = 5, color = '#00ff88') => {
      for (let i = 0; i < count; i++) {
        game.particles.push({
          x: x, y: y,
          vx: (Math.random() - 0.5) * 5,
          vy: -Math.random() * 3 - 2,
          life: 30,
          color: color
        });
      }
    };

    const spawnProjectile = () => {
      // Only spawn projectiles after level 10
      if (currentLevel < 10) return;
      
      const isHigh = Math.random() > 0.5;
      const yPos = isHigh ? game.groundY - 90 : game.groundY - 25;
      
      game.projectiles.push({
        x: canvas.width,
        y: yPos,
        width: 40,
        height: 20,
        state: 'warning',
        warningTimer: 80,
        speed: 0
      });
    };

    // --- DRAWING FUNCTIONS ---
    const drawBackground = () => {
      // DYNAMIC DAY/NIGHT CYCLE based on level
      const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      
      if (currentLevel < 15) {
        // DAY
        skyGradient.addColorStop(0, '#4facfe');
        skyGradient.addColorStop(1, '#00f2fe');
        if(timeOfDay !== 'DAY') setTimeOfDay('DAY');
      } else if (currentLevel < 30) {
        // SUNSET
        skyGradient.addColorStop(0, '#fa709a');
        skyGradient.addColorStop(1, '#fee140');
        if(timeOfDay !== 'SUNSET') setTimeOfDay('SUNSET');
      } else {
        // NIGHT
        skyGradient.addColorStop(0, '#0f0c29');
        skyGradient.addColorStop(1, '#302b63');
        if(timeOfDay !== 'NIGHT') setTimeOfDay('NIGHT');
      }

      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // SUN / MOON
      if (currentLevel < 15) {
        ctx.fillStyle = '#ffeb3b';
        ctx.beginPath();
        ctx.arc(700, 80, 40, 0, Math.PI*2);
        ctx.fill();
      } else if (currentLevel >= 30) {
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(700, 80, 30, 0, Math.PI*2);
        ctx.fill();
      }

      // Clouds
      game.clouds.forEach(c => {
        c.x -= c.speed;
        if (c.x < -100) c.x = canvas.width + 50;
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 20, 0, Math.PI*2);
        ctx.arc(c.x+20, c.y-10, 25, 0, Math.PI*2);
        ctx.fill();
      });

      const buildingColor = currentLevel < 15 ? '#2c3e50' : '#1a1a2e';
      
      [game.backgroundBuildings, game.midgroundBuildings].forEach((layer, index) => {
        const speed = index === 0 ? 0.2 : 0.5;
        layer.forEach(b => {
          b.x -= game.speed * speed;
          if (b.x < -b.width) {
             b.x = canvas.width;
             b.height = 80 + Math.random() * 100;
          }
          ctx.fillStyle = buildingColor;
          ctx.fillRect(b.x, game.groundY - b.height, b.width, b.height);
          
          ctx.fillStyle = currentLevel >= 30 ? '#f6d365' : '#8fd3f4';
          if (index === 1 && Math.random() > 0.95) {
             ctx.fillRect(b.x+10, game.groundY-b.height+20, 6, 6);
          }
        });
      });

      // Ground
      ctx.fillStyle = '#222';
      ctx.fillRect(0, game.groundY, canvas.width, canvas.height - game.groundY);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, game.groundY);
      ctx.lineTo(canvas.width, game.groundY);
      ctx.stroke();
    };

    const drawPlayer = () => {
      const p = game.player;
      const h = p.isDucking ? p.height * 0.5 : p.height;
      
      ctx.save();
      ctx.translate(p.x + p.width/2, p.y + h/2);
      ctx.rotate(p.rotation);
      
      if (game.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.globalAlpha = 0.3;
      }

      ctx.fillStyle = '#00ff88';
      ctx.fillRect(-p.width/2, -h/2, p.width, h);
      
      ctx.fillStyle = '#000';
      ctx.fillRect(-p.width/2, -h/2, p.width, 10);
      
      if (!p.onGround) {
        ctx.fillStyle = '#00cc6a';
        ctx.fillRect(-5, -5, 20, 5); 
      }
      
      ctx.restore();
      ctx.globalAlpha = 1;
    };

    const drawObstacle = (obs) => {
      const yPos = game.groundY - obs.height - (obs.yOffset || 0);
      
      if (obs.type === 'spike') {
        ctx.fillStyle = '#ff3366';
        ctx.beginPath();
        ctx.moveTo(obs.x, yPos + obs.height);
        ctx.lineTo(obs.x + obs.width/2, yPos);
        ctx.lineTo(obs.x + obs.width, yPos + obs.height);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.stroke();
      } 
      else if (obs.type === 'barrier') {
        const color = currentLevel > 15 ? '#8B4513' : '#555';
        ctx.fillStyle = color;
        ctx.fillRect(obs.x, yPos, obs.width, obs.height);
        ctx.strokeStyle = currentLevel > 15 ? '#A0522D' : '#777';
        ctx.strokeRect(obs.x, yPos, obs.width, obs.height);
        ctx.fillStyle = currentLevel > 15 ? '#A0522D' : '#666';
        ctx.fillRect(obs.x + 5, yPos + 5, obs.width - 10, obs.height - 10);
      } 
      else if (obs.type === 'pipe') {
        const grad = ctx.createLinearGradient(obs.x, 0, obs.x + obs.width, 0);
        grad.addColorStop(0, '#00b341');
        grad.addColorStop(0.5, '#00ff5e');
        grad.addColorStop(1, '#008530');
        ctx.fillStyle = grad;
        ctx.fillRect(obs.x, yPos, obs.width, obs.height);
        ctx.fillStyle = '#00ff5e';
        ctx.fillRect(obs.x - 2, yPos, obs.width + 4, 15);
        ctx.strokeStyle = '#005c21';
        ctx.strokeRect(obs.x - 2, yPos, obs.width + 4, 15);
      }
      else if (obs.type === 'moving') {
        // Moving platform
        ctx.fillStyle = '#8a2be2';
        ctx.fillRect(obs.x, yPos, obs.width, obs.height);
        ctx.strokeStyle = '#9370db';
        ctx.strokeRect(obs.x, yPos, obs.width, obs.height);
        
        // Arrow indicator
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        if (obs.direction > 0) {
          ctx.moveTo(obs.x + 10, yPos + obs.height/2);
          ctx.lineTo(obs.x + obs.width - 10, yPos + obs.height/2);
          ctx.lineTo(obs.x + obs.width - 20, yPos + obs.height/2 - 5);
          ctx.lineTo(obs.x + obs.width - 20, yPos + obs.height/2 + 5);
        } else {
          ctx.moveTo(obs.x + obs.width - 10, yPos + obs.height/2);
          ctx.lineTo(obs.x + 10, yPos + obs.height/2);
          ctx.lineTo(obs.x + 20, yPos + obs.height/2 - 5);
          ctx.lineTo(obs.x + 20, yPos + obs.height/2 + 5);
        }
        ctx.closePath();
        ctx.fill();
      }
      else if (obs.type === 'breakable') {
        // Breakable block
        ctx.fillStyle = '#cd7f32';
        ctx.fillRect(obs.x, yPos, obs.width, obs.height);
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, yPos, obs.width, obs.height);
        
        // Crack pattern
        ctx.strokeStyle = '#a0522d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(obs.x + 10, yPos + 5);
        ctx.lineTo(obs.x + obs.width - 10, yPos + obs.height - 5);
        ctx.moveTo(obs.x + obs.width - 10, yPos + 5);
        ctx.lineTo(obs.x + 10, yPos + obs.height - 5);
        ctx.stroke();
      }
      else if (obs.type === 'bouncing') {
        // Bouncing platform (trampoline-like)
        ctx.fillStyle = '#00bfff';
        ctx.fillRect(obs.x, yPos, obs.width, obs.height);
        ctx.strokeStyle = '#009acd';
        ctx.strokeRect(obs.x, yPos, obs.width, obs.height);
        
        // Spring pattern
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for(let i = 0; i < obs.width; i += 20) {
          ctx.moveTo(obs.x + i, yPos + obs.height);
          ctx.lineTo(obs.x + i + 10, yPos + 5);
          ctx.lineTo(obs.x + i + 20, yPos + obs.height);
        }
        ctx.stroke();
      }
    };

    const drawProjectile = (p) => {
      if (p.state === 'warning') {
        if (Math.floor(Date.now() / 150) % 2 === 0) {
          ctx.fillStyle = 'red';
          ctx.font = 'bold 30px Arial';
          ctx.fillText('⚠️', canvas.width - 50, p.y + 20);
          
          ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
          ctx.setLineDash([10, 10]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, p.y + 10);
          ctx.lineTo(canvas.width, p.y + 10);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        ctx.fillStyle = '#ff3300';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 10, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'orange';
        ctx.fillRect(p.x + 20, p.y + 5, 30, 10);
      }
    };

    const drawCollectible = (item) => {
      ctx.save();
      const bob = Math.sin(Date.now() / 200) * 5;
      ctx.translate(item.x + 10, item.y + 10 + bob);
      
      if (item.type === 'coin') {
        ctx.rotate(Date.now() / 300);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-10, -10, 20, 20);
        ctx.fillStyle = '#FFF';
        ctx.fillRect(-5, -5, 5, 5);
      }
      ctx.restore();
    };

    const drawMessages = () => {
      game.messages = game.messages.filter(m => m.life > 0);
      game.messages.forEach(m => {
        m.life--;
        m.y -= 1;
        ctx.font = `bold ${m.size || 40}px Arial`;
        ctx.fillStyle = `rgba(255, 255, 255, ${m.life/50})`;
        ctx.strokeStyle = `rgba(0, 0, 0, ${m.life/50})`;
        ctx.lineWidth = 2;
        ctx.textAlign = 'center';
        ctx.fillText(m.text, m.x, m.y);
        ctx.strokeText(m.text, m.x, m.y);
      });
    };

    // --- PHYSICS & LOGIC ---
    const updatePhysics = () => {
      const p = game.player;
      p.vy += CONFIG.GRAVITY;
      p.y += p.vy;

      let onPlatform = false;
      const playerBottom = p.y + p.height;
      const playerRight = p.x + p.width - 5;
      const playerLeft = p.x + 5;

      // Update moving platforms
      game.obstacles.forEach(obs => {
        if (obs.type === 'moving') {
          // Move platform horizontally
          obs.x += obs.speed * obs.direction;
          
          // Bounce at edges
          if (obs.x <= 0 || obs.x + obs.width >= canvas.width) {
            obs.direction *= -1;
          }
        }
        
        obs.x -= game.speed;

        const obsBottom = game.groundY - (obs.yOffset || 0);
        const obsTop = obsBottom - obs.height;
        const obsLeft = obs.x;
        const obsRight = obs.x + obs.width;

        const overlappingX = playerRight > obsLeft && playerLeft < obsRight;
        const overlappingY = playerBottom > obsTop && p.y < obsBottom;

        if (overlappingX && overlappingY) {
          // Platform Logic
          if (obs.type === 'barrier' || obs.type === 'pipe' || obs.type === 'moving' || obs.type === 'breakable' || obs.type === 'bouncing') {
            const prevBottom = (p.y - p.vy) + p.height;
            if (prevBottom <= obsTop + 20 && p.vy >= 0) {
              p.y = obsTop - p.height;
              
              // Extra bounce for bouncing platforms
              if (obs.type === 'bouncing') {
                p.vy = obs.bouncePower || -18;
              } else {
                p.vy = 0;
              }
              
              p.onGround = true;
              p.jumpsRemaining = 2;
              p.rotation = 0;
              onPlatform = true;
              
              // Breakable block breaks when landed on
              if (obs.type === 'breakable') {
                const index = game.obstacles.indexOf(obs);
                if (index > -1) {
                  game.obstacles.splice(index, 1);
                  spawnParticles(obs.x + obs.width/2, obsTop, 10, '#cd7f32');
                }
              }
            } else {
              takeDamage(); // Hit side/bottom
            }
          } else {
            takeDamage(); // Hit spike
          }
        }
      });

      if (!onPlatform) {
        if (p.y + p.height >= game.groundY) {
          p.y = game.groundY - p.height;
          p.vy = 0;
          p.onGround = true;
          p.jumpsRemaining = 2;
          p.rotation = 0;
        } else {
          p.onGround = false;
          p.rotation += 0.1;
        }
      }
    };

    const updateGameStatus = () => {
      // Update speed based on current level (smooth transition)
      const targetSpeed = calculateSpeed(currentLevel);
      if (Math.abs(game.speed - targetSpeed) > 0.01) {
        game.speed += (targetSpeed - game.speed) * 0.02; // Very smooth transition
      }

      // Calculate level progress
      game.levelProgress = calculateLevelProgress();

      // Level Up Logic - Only when reaching the milestone
      if (game.score >= game.nextMilestone) {
        const newLevel = currentLevel + 1;
        setCurrentLevel(newLevel);
        
        // Update next milestone for new level
        game.nextMilestone += CONFIG.SCORE_MILESTONE;
        
        // Show level up message
        game.messages.push({
          text: `LEVEL ${newLevel}!`,
          x: canvas.width / 2,
          y: canvas.height / 2,
          life: 120,
          size: 70
        });
        
        // Give bonus for level completion
        game.score += 500;
        spawnParticles(canvas.width/2, canvas.height/2, 20, '#ffff00');
      }

      // Projectile Logic
      game.projectiles = game.projectiles.filter(proj => {
        if (proj.state === 'warning') {
          proj.warningTimer--;
          if (proj.warningTimer <= 0) proj.state = 'firing';
        } else {
          proj.x -= (game.speed + 15);
          
          const p = game.player;
          const h = p.isDucking ? p.height * 0.5 : p.height;
          
          if (
            p.x < proj.x + 20 && p.x + p.width > proj.x - 20 &&
            p.y < proj.y + 10 && p.y + h > proj.y - 10
          ) {
            takeDamage();
            return false;
          }
        }
        drawProjectile(proj);
        return proj.x > -50;
      });

      // Spawn projectiles more frequently at higher levels
      const projectileChance = currentLevel >= 20 ? 0.003 : 
                              currentLevel >= 10 ? 0.002 : 0.001;
      if (Math.random() < projectileChance) spawnProjectile();
    };

    const takeDamage = () => {
      const game = gameRef.current;
      if (!game.invincible) {
        game.lives--;
        game.invincible = true;
        game.invincibleTimer = 120;
        
        spawnParticles(game.player.x, game.player.y, 15, '#ff0000');
        game.messages.push({ 
          text: "HIT!", 
          x: canvas.width / 2, 
          y: canvas.height / 2, 
          life: 60 
        });
        
        // RECOIL
        game.player.vy = -10;
        
        if (game.lives <= 0) {
          setGameState('gameover');
          if (game.score > highScore) setHighScore(game.score);
        }
      }
    };

    const spawnLogic = () => {
      const lastObs = game.obstacles[game.obstacles.length - 1];
      
      // Adjust spawn buffer based on speed (less space when faster)
      const adjustedBuffer = CONFIG.SPAWN_BUFFER * (CONFIG.START_SPEED / game.speed);
      
      if (!lastObs || lastObs.x < canvas.width - adjustedBuffer) {
        // Combine all available patterns for current level
        const availablePatterns = [...PATTERNS, ...SPECIAL_OBSTACLES].filter(
          p => p.minLevel <= currentLevel
        );
        
        if (availablePatterns.length > 0) {
          // Weight patterns - easier patterns more likely at lower levels
          let pattern;
          if (currentLevel < 10) {
            // 80% chance for basic patterns in early levels
            const basicPatterns = availablePatterns.filter(p => p.minLevel <= 5);
            pattern = Math.random() < 0.8 && basicPatterns.length > 0 
              ? basicPatterns[Math.floor(Math.random() * basicPatterns.length)]
              : availablePatterns[Math.floor(Math.random() * availablePatterns.length)];
          } else {
            pattern = availablePatterns[Math.floor(Math.random() * availablePatterns.length)];
          }
          
          pattern.obstacles.forEach(o => {
            game.obstacles.push({
              ...o,
              x: canvas.width + o.x,
              yOffset: o.onTop ? 100 : 0 
            });
          });
          
          if (pattern.coins) {
            pattern.coins.forEach(c => {
              game.collectibles.push({
                x: canvas.width + c.x,
                y: game.groundY - c.y,
                type: 'coin'
              });
            });
          }
        }
      }
    };

    // --- MAIN LOOP ---
    const gameLoop = () => {
      if (gameState !== 'playing') return;
      game.frameCount++;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Random encouragement messages
      if (game.frameCount % 1000 === 0) {
        game.messages.push({
          text: SYSTEM_MESSAGES[Math.floor(Math.random() * SYSTEM_MESSAGES.length)],
          x: canvas.width / 2,
          y: canvas.height / 2,
          life: 80
        });
      }

      spawnLogic();
      updatePhysics();
      updateGameStatus();
      
      if (game.invincible) {
        game.invincibleTimer--;
        if (game.invincibleTimer <= 0) {
          game.invincible = false;
        }
      }

      drawBackground();
      
      game.obstacles = game.obstacles.filter(o => {
        if (o.x + o.width < -100) return false;
        drawObstacle(o);
        return true;
      });

      game.collectibles = game.collectibles.filter(c => {
        c.x -= game.speed;
        drawCollectible(c);
        const dx = (game.player.x + 15) - (c.x + 10);
        const dy = (game.player.y + 20) - (c.y + 10);
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 30) {
          if (c.type === 'coin') {
            game.score += 50;
            setCoinsCollected(prev => prev + 1);
            spawnParticles(c.x, c.y, 5, '#ffd700');
          }
          return false;
        }
        return c.x > -50;
      });

      game.particles = game.particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
        return p.life > 0;
      });

      drawPlayer();
      drawMessages();
      
      // Score increases every frame (1 point per frame)
      game.score++;
      setScore(game.score);
      
      // Draw Lives
      for(let i = 0; i < 3; i++) {
        ctx.fillStyle = i < game.lives ? '#ff0055' : '#550011';
        ctx.beginPath();
        ctx.arc(canvas.width - 40 - (i * 30), 40, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Cross out lost lives
        if (i >= game.lives) {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(canvas.width - 40 - (i * 30) - 8, 40 - 8);
          ctx.lineTo(canvas.width - 40 - (i * 30) + 8, 40 + 8);
          ctx.stroke();
        }
      }

      // Draw progress bar
      drawProgressBar();

      game.animationId = requestAnimationFrame(gameLoop);
    };

    const drawProgressBar = () => {
      const progress = game.levelProgress;
      const barWidth = 200;
      const barHeight = 15;
      const x = canvas.width - barWidth - 20;
      const y = 70;
      
      // Background
      ctx.fillStyle = '#333';
      ctx.fillRect(x, y, barWidth, barHeight);
      
      // Progress
      ctx.fillStyle = '#00ff88';
      ctx.fillRect(x, y, (progress / 100) * barWidth, barHeight);
      
      // Border
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, barWidth, barHeight);
      
      // Text
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Level ${currentLevel}: ${progress}%`, x + barWidth/2, y - 5);
    };

    const handleInput = (e) => {
      if (gameState !== 'playing') return;
      
      if (e.type === 'click' || e.code === 'Space' || e.code === 'ArrowUp') {
        if (e.type === 'keydown' && e.repeat) return;
        if (game.player.jumpsRemaining > 0) {
          game.player.vy = CONFIG.JUMP_FORCE;
          game.player.jumpsRemaining--;
          game.player.onGround = false;
          spawnParticles(game.player.x, game.player.y + 40, 5, '#fff');
        }
      }
      if (e.code === 'ArrowDown') game.player.isDucking = true;
    };
    
    const handleKeyUp = (e) => {
      if (e.code === 'ArrowDown') game.player.isDucking = false;
    };

    window.addEventListener('keydown', handleInput);
    window.addEventListener('keyup', handleKeyUp);
    canvas.addEventListener('click', handleInput);

    if (gameState === 'playing') {
      game.score = 0;
      game.speed = CONFIG.START_SPEED;
      game.nextMilestone = CONFIG.SCORE_MILESTONE;
      game.levelProgress = 0;
      setCoinsCollected(0);
      setCurrentLevel(1);
      game.lives = 3;
      game.obstacles = [];
      game.collectibles = [];
      game.projectiles = [];
      game.player.y = 0;
      game.player.vy = 0;
      game.invincible = false;
      game.invincibleTimer = 0;
      game.frameCount = 0;
      initBackground();
      gameLoop();
    }

    return () => {
      window.removeEventListener('keydown', handleInput);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('click', handleInput);
      if (game.animationId) {
        cancelAnimationFrame(game.animationId);
      }
    };
  }, [gameState, currentLevel]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900 select-none">
      <div className="relative group">
        
        {/* MENU */}
        {gameState === 'menu' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 rounded-lg backdrop-blur-sm">
            <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 mb-4 animate-pulse">
              SKY RUNNER
            </h1>
            <div className="text-gray-300 text-center mb-8 font-mono">
              <p className="text-xl">SPACE / UP ARROW / CLICK to Jump</p>
              <p className="text-xl">DOWN ARROW to Duck</p>
              <p className="mt-4 text-lg text-blue-300">Progressive Difficulty</p>
              <p className="text-sm text-gray-400">• Speed increases slowly over time</p>
              <p className="text-sm text-gray-400">• New obstacles every few levels</p>
              <p className="text-sm text-gray-400">• 2000 points per level</p>
            </div>
            <button
              onClick={() => setGameState('playing')}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold text-xl rounded-lg hover:scale-110 transition-transform shadow-lg hover:shadow-xl"
            >
              START RUNNING
            </button>
            {highScore > 0 && (
              <div className="mt-6 p-3 bg-gray-800/50 rounded-lg">
                <div className="text-yellow-400 text-lg font-bold">High Score: {highScore}</div>
                <div className="text-gray-400 text-sm">Best Level: {Math.floor(highScore / 2000) + 1}</div>
              </div>
            )}
          </div>
        )}

        {/* GAME OVER */}
        {gameState === 'gameover' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-red-900/90 to-black/90 z-10 rounded-lg p-8">
            <h1 className="text-6xl font-bold text-white mb-4 animate-bounce">GAME OVER</h1>
            <div className="text-center mb-8 bg-black/50 p-6 rounded-xl">
              <div className="text-3xl text-yellow-400 mb-2">Score: {score}</div>
              <div className="text-2xl text-green-300 mb-2">Coins: {coinsCollected}</div>
              <div className="text-2xl text-blue-300 mb-2">Level: {currentLevel}</div>
              <div className="text-xl text-cyan-300">Distance: {Math.floor(score / 10)}m</div>
              {score > highScore && (
                <div className="mt-4 text-2xl text-yellow-300 animate-pulse font-bold">
                  🏆 NEW HIGH SCORE! 🏆
                </div>
              )}
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => setGameState('playing')}
                className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold text-xl rounded-lg hover:scale-105 transition-transform shadow-lg"
              >
                PLAY AGAIN
              </button>
              <button
                onClick={() => setGameState('menu')}
                className="px-8 py-3 bg-gradient-to-r from-gray-500 to-gray-700 text-white font-bold text-xl rounded-lg hover:scale-105 transition-transform shadow-lg"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        )}
        
        {/* HUD */}
        {gameState === 'playing' && (
          <div className="absolute top-4 left-4 text-white font-bold font-mono text-xl z-0 pointer-events-none drop-shadow-md w-full pr-8">
            <div className="flex justify-between items-start">
              <div className="bg-black/50 p-3 rounded-lg">
                <div className="text-2xl">SCORE: {score}</div>
                <div className="text-xl text-yellow-400">COINS: {coinsCollected}</div>
                <div className="text-lg text-cyan-400">LIVES: {gameRef.current.lives}</div>
              </div>
              <div className="text-right bg-black/50 p-3 rounded-lg">
                <div className="text-2xl text-cyan-400">LEVEL {currentLevel}</div>
                <div className="text-lg text-gray-300">{timeOfDay}</div>
                <div className="text-lg text-green-300">SPEED: {Math.round(gameRef.current.speed * 10) / 10}</div>
                <div className="text-sm text-blue-300 mt-1">Next Level: {gameRef.current.nextMilestone - score} pts</div>
              </div>
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          width={800}
          height={400}
          className="border-4 border-gray-800 rounded-xl shadow-2xl bg-gray-900"
        />
      </div>
    </div>
  );
};

export default ParkourRunner;



//another file
// import React, { useState, useEffect, useRef } from 'react';

// const ParkourRunner = () => {
//   const canvasRef = useRef(null);
//   const [gameState, setGameState] = useState('menu');
//   const [score, setScore] = useState(0);
//   const [coinsCollected, setCoinsCollected] = useState(0);
//   const [highScore, setHighScore] = useState(0);
//   const [currentPhase, setCurrentPhase] = useState('CITY START');

//   // --- CONFIGURATION ---
//   const CONFIG = {
//     GRAVITY: 0.6,
//     JUMP_FORCE: -12,
//     START_SPEED: 3.5,     // Comfortable Jog
//     MAX_SPEED: 9.0,       // Cap speed so it doesn't become impossible
//     SPEED_FACTOR: 0.0005, // Very slow, smooth acceleration per frame
//     SPAWN_BUFFER: 400     // More space between structures
//   };

//   const SYSTEM_MESSAGES = ["FOCUS", "SMOOTH", "DON'T STOP", "FLOW"];

//   // --- PATTERN LIBRARIES ---
  
//   // PHASE 1: Simple, clean structures (0 - 1000 Score)
//   const PHASE_1_PATTERNS = [
//     {
//       id: 'p1_stairs',
//       width: 800,
//       obstacles: [
//         { type: 'barrier', x: 0, w: 60, h: 40 },
//         { type: 'barrier', x: 200, w: 60, h: 80 }, // Wide steps
//         { type: 'barrier', x: 400, w: 100, h: 120 }
//       ],
//       coins: [{ x: 230, y: 140 }, { x: 450, y: 180 }]
//     },
//     {
//       id: 'p1_pipe_gap',
//       width: 700,
//       obstacles: [
//         { type: 'pipe', x: 0, w: 50, h: 50 },
//         { type: 'pipe', x: 300, w: 50, h: 50 } // Simple jump
//       ],
//       coins: [{ x: 150, y: 100 }]
//     }
//   ];

//   // PHASE 2: Floating Islands & Precision (1000 - 2500 Score)
//   const PHASE_2_PATTERNS = [
//     {
//       id: 'p2_floating_run',
//       width: 900,
//       obstacles: [
//         { type: 'barrier', x: 0, w: 50, h: 100 },
//         { type: 'floating', x: 200, w: 100, h: 20 }, // Platform
//         { type: 'floating', x: 400, w: 100, h: 20 }, // Platform
//         { type: 'barrier', x: 600, w: 50, h: 100 }
//       ],
//       coins: [{ x: 250, y: 150 }, { x: 450, y: 150 }]
//     },
//     {
//       id: 'p2_tight_squeeze',
//       width: 800,
//       obstacles: [
//         { type: 'spike', x: 200, w: 40, h: 40 },
//         { type: 'floating', x: 200, w: 40, h: 40, yOffset: 120 } // Floating block above spike
//       ],
//       coins: [{ x: 220, y: 80 }]
//     }
//   ];

//   // PHASE 3: The Fortress (Complex) (2500+ Score)
//   const PHASE_3_PATTERNS = [
//     {
//       id: 'p3_castle_wall',
//       width: 1200,
//       obstacles: [
//         { type: 'barrier', x: 0, w: 40, h: 150 },
//         { type: 'barrier', x: 150, w: 40, h: 100 },
//         { type: 'spike', x: 300, w: 40, h: 40 },
//         { type: 'barrier', x: 450, w: 40, h: 100 },
//         { type: 'barrier', x: 600, w: 40, h: 150 }
//       ],
//       coins: [{ x: 320, y: 100 }]
//     }
//   ];
  
//   const gameRef = useRef({
//     player: { 
//       x: 100, y: 0, vy: 0, width: 30, height: 40, 
//       isJumping: false, rotation: 0, isDucking: false, 
//       jumpsRemaining: 2, onGround: false 
//     },
//     obstacles: [],
//     projectiles: [],
//     collectibles: [],
//     messages: [],
//     backgroundBuildings: [],
//     clouds: [],
//     speed: CONFIG.START_SPEED,
//     score: 0,
//     lives: 3,
//     groundY: 0,
//     animationId: null,
//     particles: [],
//     invincible: false,
//     invincibleTimer: 0,
//     frameCount: 0
//   });

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
    
//     const ctx = canvas.getContext('2d');
//     const game = gameRef.current;
//     game.groundY = canvas.height - 80;

//     // --- INITIALIZERS ---
//     const initBackground = () => {
//       game.backgroundBuildings = [];
//       game.clouds = [];
      
//       for (let i = 0; i < 10; i++) {
//         game.backgroundBuildings.push({
//           x: i * 100,
//           width: 50 + Math.random() * 50,
//           height: 50 + Math.random() * 150,
//         });
//       }
//       for (let i = 0; i < 5; i++) {
//         game.clouds.push({
//           x: Math.random() * canvas.width,
//           y: 50 + Math.random() * 100,
//           width: 60 + Math.random() * 40,
//           speed: 0.2 + Math.random() * 0.3
//         });
//       }
//     };

//     const spawnParticles = (x, y, count = 5, color = '#00ff88') => {
//       for (let i = 0; i < count; i++) {
//         game.particles.push({
//           x: x, y: y,
//           vx: (Math.random() - 0.5) * 6,
//           vy: -Math.random() * 4 - 2,
//           life: 40,
//           color: color
//         });
//       }
//     };

//     // --- DRAWING ---
//     const drawBackground = () => {
//       // Dynamic Background Color based on Score (Day -> Night cycle)
//       const cycle = Math.sin(game.score / 2000); // Slow cycle
      
//       let r, g, b;
//       if (cycle > 0) { // Day/Sunset
//         r = 135 + (cycle * 50);
//         g = 206 - (cycle * 50);
//         b = 235;
//       } else { // Night
//         r = 20;
//         g = 24;
//         b = 82;
//       }

//       ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
//       ctx.fillRect(0, 0, canvas.width, canvas.height);

//       // Clouds
//       game.clouds.forEach(c => {
//         c.x -= c.speed;
//         if (c.x < -100) c.x = canvas.width + 50;
//         ctx.fillStyle = 'rgba(255,255,255,0.4)';
//         ctx.beginPath();
//         ctx.arc(c.x, c.y, 20, 0, Math.PI*2);
//         ctx.arc(c.x+20, c.y-10, 25, 0, Math.PI*2);
//         ctx.fill();
//       });

//       // Buildings
//       ctx.fillStyle = cycle > 0 ? '#2c3e50' : '#101010'; // Darker at night
//       game.backgroundBuildings.forEach(b => {
//         b.x -= game.speed * 0.3;
//         if (b.x < -b.width) {
//              b.x = canvas.width;
//              b.height = 50 + Math.random() * 150;
//         }
//         ctx.fillRect(b.x, game.groundY - b.height, b.width, b.height);
        
//         // Windows (Turn on at night)
//         if (cycle < 0) {
//           ctx.fillStyle = '#f1c40f';
//           if(Math.random() > 0.98) ctx.fillRect(b.x + 10, game.groundY - b.height + 10, 5, 5);
//           ctx.fillStyle = '#101010'; // Reset
//         }
//       });

//       // Ground
//       ctx.fillStyle = '#222';
//       ctx.fillRect(0, game.groundY, canvas.width, canvas.height - game.groundY);
//       ctx.strokeStyle = '#fff';
//       ctx.lineWidth = 2;
//       ctx.beginPath();
//       ctx.moveTo(0, game.groundY);
//       ctx.lineTo(canvas.width, game.groundY);
//       ctx.stroke();
//     };

//     const drawPlayer = () => {
//       const p = game.player;
//       const h = p.isDucking ? p.height * 0.5 : p.height;
      
//       ctx.save();
//       ctx.translate(p.x + p.width/2, p.y + h/2);
//       ctx.rotate(p.rotation);
      
//       // GHOST MODE: When invincible, player is transparent
//       if (game.invincible) {
//         ctx.globalAlpha = 0.4;
//       }

//       // Body
//       ctx.fillStyle = '#00ff88';
//       ctx.fillRect(-p.width/2, -h/2, p.width, h);
      
//       // Headband
//       ctx.fillStyle = '#000';
//       ctx.fillRect(-p.width/2, -h/2, p.width, 10);
      
//       ctx.restore();
//       ctx.globalAlpha = 1;
//     };

//     const drawObstacle = (obs) => {
//       const yPos = game.groundY - obs.height - (obs.yOffset || 0);
      
//       if (obs.type === 'spike') {
//         ctx.fillStyle = '#e74c3c';
//         ctx.beginPath();
//         ctx.moveTo(obs.x, yPos + obs.height);
//         ctx.lineTo(obs.x + obs.width/2, yPos);
//         ctx.lineTo(obs.x + obs.width, yPos + obs.height);
//         ctx.fill();
//         ctx.strokeStyle = '#fff';
//         ctx.lineWidth = 2;
//         ctx.stroke();
//       } 
//       else if (obs.type === 'barrier') {
//         // Style changes based on Phase
//         ctx.fillStyle = game.score > 2500 ? '#5d4037' : '#7f8c8d'; // Brown in phase 3, Grey in 1/2
//         ctx.fillRect(obs.x, yPos, obs.width, obs.height);
        
//         // Detail
//         ctx.fillStyle = 'rgba(0,0,0,0.2)';
//         ctx.fillRect(obs.x + 5, yPos + 5, obs.width - 10, obs.height - 10);
//       } 
//       else if (obs.type === 'pipe') {
//         ctx.fillStyle = '#27ae60';
//         ctx.fillRect(obs.x, yPos, obs.width, obs.height);
//         ctx.fillStyle = '#2ecc71';
//         ctx.fillRect(obs.x - 4, yPos, obs.width + 8, 20); // Lip
//       }
//       else if (obs.type === 'floating') {
//         ctx.fillStyle = '#8e44ad';
//         ctx.fillRect(obs.x, yPos, obs.width, obs.height);
//         ctx.strokeStyle = '#fff';
//         ctx.strokeRect(obs.x, yPos, obs.width, obs.height);
//       }
//     };

//     const drawCollectible = (item) => {
//       ctx.save();
//       const bob = Math.sin(Date.now() / 200) * 5;
//       ctx.translate(item.x + 10, item.y + 10 + bob);
      
//       if (item.type === 'coin') {
//         ctx.rotate(Date.now() / 300);
//         ctx.fillStyle = '#f1c40f';
//         ctx.beginPath();
//         ctx.arc(0, 0, 10, 0, Math.PI*2);
//         ctx.fill();
//         ctx.fillStyle = '#fff';
//         ctx.font = '10px Arial';
//         ctx.fillText('$', -3, 3);
//       }
//       ctx.restore();
//     };

//     const drawMessages = () => {
//       game.messages = game.messages.filter(m => m.life > 0);
//       game.messages.forEach(m => {
//         m.life--;
//         m.y -= 1;
//         ctx.font = `bold ${m.size || 40}px Arial`;
//         ctx.fillStyle = `rgba(255, 255, 255, ${m.life/50})`;
//         ctx.strokeStyle = `rgba(0, 0, 0, ${m.life/50})`;
//         ctx.lineWidth = 2;
//         ctx.textAlign = 'center';
//         ctx.fillText(m.text, m.x, m.y);
//         ctx.strokeText(m.text, m.x, m.y);
//       });
//     };

//     // --- PHYSICS ENGINE ---
//     const updatePhysics = () => {
//       const p = game.player;
//       p.vy += CONFIG.GRAVITY;
//       p.y += p.vy;

//       let onPlatform = false;
//       const playerBottom = p.y + p.height;
//       const playerRight = p.x + p.width - 5;
//       const playerLeft = p.x + 5;

//       game.obstacles.forEach(obs => {
//         obs.x -= game.speed;

//         // Hitbox Calculations
//         const obsBottom = game.groundY - (obs.yOffset || 0);
//         const obsTop = obsBottom - obs.height;
//         const obsLeft = obs.x;
//         const obsRight = obs.x + obs.width;

//         const overlappingX = playerRight > obsLeft && playerLeft < obsRight;
//         const overlappingY = playerBottom > obsTop && p.y < obsBottom;

//         if (overlappingX && overlappingY) {
          
//           // SOLID OBJECTS (Run on top)
//           if (obs.type === 'barrier' || obs.type === 'pipe' || obs.type === 'floating') {
            
//             // Check if landing on top
//             // We use previous Y to check if we fell INTO it or hit SIDE
//             const prevBottom = (p.y - p.vy) + p.height;
            
//             // Tolerance to snap to top
//             if (prevBottom <= obsTop + 20 && p.vy >= 0) {
//                // SUCCESSFUL LANDING
//                p.y = obsTop - p.height;
//                p.vy = 0;
//                p.onGround = true;
//                p.jumpsRemaining = 2;
//                p.rotation = 0;
//                onPlatform = true;
//             } else {
//                // HIT SIDE/BOTTOM -> DAMAGE
//                takeDamage();
//             }
//           } else {
//             // SPIKES -> DAMAGE
//             takeDamage();
//           }
//         }
//       });

//       // Floor Collision
//       if (!onPlatform) {
//         if (p.y + p.height >= game.groundY) {
//           p.y = game.groundY - p.height;
//           p.vy = 0;
//           p.onGround = true;
//           p.jumpsRemaining = 2;
//           p.rotation = 0;
//         } else {
//           p.onGround = false;
//           p.rotation += 0.1;
//         }
//       }
//     };

//     const takeDamage = () => {
//       const game = gameRef.current;
      
//       // If already invincible, ignore collision entirely (GHOST MODE)
//       if (game.invincible) return;

//       game.lives--;
      
//       // TRIGGER GAME OVER IMMEDIATELY
//       if (game.lives <= 0) {
//         setGameState('gameover');
//         if (game.score > highScore) setHighScore(game.score);
//         return;
//       }

//       // Activate Invincibility
//       game.invincible = true;
//       game.invincibleTimer = 120; // 2 Seconds (at 60fps)
      
//       // Visual Feedback
//       spawnParticles(game.player.x, game.player.y, 20, '#e74c3c');
//       game.messages.push({ text: "OUCH!", x: 400, y: 200, life: 60 });
      
//       // Recoil (Push up so they don't get stuck)
//       game.player.vy = -10;
//     };

//     const updateGameStatus = () => {
//       // SMOOTH SPEED INCREASE (Logarithmic/Linear mix)
//       // Increases by 0.0005 per frame. In 10 seconds (600 frames), speed increases by 0.3.
//       // This is very subtle but effective.
//       if (game.speed < CONFIG.MAX_SPEED) {
//         game.speed += CONFIG.SPEED_FACTOR;
//       }

//       // Update Phase UI
//       if (game.score > 2500 && currentPhase !== 'THE FORTRESS') setCurrentPhase('THE FORTRESS');
//       else if (game.score > 1000 && game.score < 2500 && currentPhase !== 'SKY ISLANDS') setCurrentPhase('SKY ISLANDS');

//       // Random Message
//       if (Math.random() < 0.001) {
//         game.messages.push({
//           text: SYSTEM_MESSAGES[Math.floor(Math.random() * SYSTEM_MESSAGES.length)],
//           x: canvas.width / 2,
//           y: 100,
//           life: 100,
//           size: 30
//         });
//       }
//     };

//     const spawnLogic = () => {
//       const lastObs = game.obstacles[game.obstacles.length - 1];
      
//       // Wait for enough space (SPAWN_BUFFER)
//       if (!lastObs || lastObs.x < canvas.width - CONFIG.SPAWN_BUFFER) {
        
//         // SELECT PATTERN BASED ON PHASE
//         let pool = PHASE_1_PATTERNS;
//         if (game.score > 2500) pool = PHASE_3_PATTERNS;
//         else if (game.score > 1000) pool = PHASE_2_PATTERNS;

//         // 70% Chance for Pattern, 30% Chance for simple block
//         if (Math.random() < 0.7) {
//           const pattern = pool[Math.floor(Math.random() * pool.length)];
          
//           pattern.obstacles.forEach(o => {
//             game.obstacles.push({
//               ...o,
//               x: canvas.width + o.x, // Offset from right edge
//               width: o.w,
//               height: o.h
//             });
//           });

//           if (pattern.coins) {
//             pattern.coins.forEach(c => {
//               game.collectibles.push({
//                 x: canvas.width + c.x,
//                 y: game.groundY - c.y,
//                 type: 'coin'
//               });
//             });
//           }
//         } else {
//           // Simple Filler
//           game.obstacles.push({
//             type: 'barrier',
//             x: canvas.width,
//             width: 50,
//             height: 50,
//             w: 50, h: 50
//           });
//         }
//       }
//     };

//     // --- MAIN LOOP ---
//     const gameLoop = () => {
//       if (gameState !== 'playing') return;
//       game.frameCount++;
      
//       ctx.clearRect(0, 0, canvas.width, canvas.height);
      
//       spawnLogic();
//       updatePhysics();
//       updateGameStatus();
      
//       if (game.invincibleTimer > 0) game.invincibleTimer--;
//       else game.invincible = false;

//       drawBackground();
      
//       // Render Obstacles
//       game.obstacles = game.obstacles.filter(o => {
//         if (o.x + o.width < -100) return false;
//         drawObstacle(o);
//         return true;
//       });

//       // Render Collectibles
//       game.collectibles = game.collectibles.filter(c => {
//         c.x -= game.speed;
//         drawCollectible(c);
//         const dx = (game.player.x + 15) - (c.x + 10);
//         const dy = (game.player.y + 20) - (c.y + 10);
//         const dist = Math.sqrt(dx*dx + dy*dy);
//         if (dist < 30) {
//           if (c.type === 'coin') {
//             game.score += 50;
//             setCoinsCollected(prev => prev + 1);
//             spawnParticles(c.x, c.y, 5, '#f1c40f');
//           }
//           return false;
//         }
//         return c.x > -50;
//       });

//       // Render Particles
//       game.particles = game.particles.filter(p => {
//         p.x += p.vx;
//         p.y += p.vy;
//         p.life--;
//         ctx.fillStyle = p.color;
//         ctx.fillRect(p.x, p.y, 3, 3);
//         return p.life > 0;
//       });

//       drawPlayer();
//       drawMessages();
      
//       game.score++;
//       setScore(game.score);
      
//       game.animationId = requestAnimationFrame(gameLoop);
//     };

//     // --- INPUTS ---
//     const handleInput = (e) => {
//       if (gameState !== 'playing') return;
      
//       if (e.type === 'click' || e.code === 'Space' || e.code === 'ArrowUp') {
//         if (e.type === 'keydown' && e.repeat) return;
//         if (game.player.jumpsRemaining > 0) {
//           game.player.vy = CONFIG.JUMP_FORCE;
//           game.player.jumpsRemaining--;
//           game.player.onGround = false;
//           spawnParticles(game.player.x, game.player.y + 40, 5, '#fff');
//         }
//       }
//       if (e.code === 'ArrowDown') game.player.isDucking = true;
//     };
    
//     const handleKeyUp = (e) => {
//       if (e.code === 'ArrowDown') game.player.isDucking = false;
//     };

//     window.addEventListener('keydown', handleInput);
//     window.addEventListener('keyup', handleKeyUp);
//     canvas.addEventListener('click', handleInput);

//     if (gameState === 'playing') {
//       game.score = 0;
//       game.speed = CONFIG.START_SPEED;
//       setCoinsCollected(0);
//       game.lives = 3;
//       game.obstacles = [];
//       game.collectibles = [];
//       game.player.y = 0;
//       game.player.vy = 0;
//       game.frameCount = 0;
//       setCurrentPhase('CITY START');
//       initBackground();
//       gameLoop();
//     }

//     return () => {
//       window.removeEventListener('keydown', handleInput);
//       window.removeEventListener('keyup', handleKeyUp);
//       canvas.removeEventListener('click', handleInput);
//       cancelAnimationFrame(game.animationId);
//     };
//   }, [gameState]);

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gray-900 select-none">
//       <div className="relative group">
        
//         {/* MENU */}
//         {gameState === 'menu' && (
//           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 rounded-lg backdrop-blur-sm">
//             <h1 className="text-6xl font-black text-white mb-2 tracking-widest">
//               VELOCITY
//             </h1>
//             <p className="text-gray-400 mb-8 font-mono">ENDLESS PARKOUR</p>
//             <button
//               onClick={() => setGameState('playing')}
//               className="px-10 py-3 bg-white text-black font-bold text-xl hover:bg-gray-200 transition-colors"
//             >
//               RUN
//             </button>
//           </div>
//         )}

//         {/* GAME OVER */}
//         {gameState === 'gameover' && (
//           <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/95 z-10 rounded-lg">
//             <h1 className="text-5xl font-bold text-white mb-4">WIPEOUT</h1>
//             <div className="text-center mb-8 space-y-2">
//               <p className="text-2xl text-yellow-400 font-mono">SCORE: {score}</p>
//               <p className="text-white font-mono">COINS: {coinsCollected}</p>
//             </div>
//             <button
//               onClick={() => setGameState('playing')}
//               className="px-8 py-3 bg-transparent border-2 border-white text-white font-bold hover:bg-white hover:text-red-900 transition-colors"
//             >
//               RETRY
//             </button>
//           </div>
//         )}
        
//         {/* HUD */}
//         {gameState === 'playing' && (
//           <div className="absolute top-4 left-4 text-white font-bold font-mono text-xl z-0 pointer-events-none w-full pr-8">
//             <div className="flex justify-between items-start">
//               <div className="flex flex-col gap-1">
//                 <span className="text-2xl">{score}</span>
//                 <span className="text-yellow-400 text-sm">$ {coinsCollected}</span>
//               </div>
//               <div className="flex flex-col items-end">
//                 <div className="flex gap-1 mb-1">
//                   {[...Array(3)].map((_, i) => (
//                     <div 
//                       key={i} 
//                       className={`w-4 h-4 rounded-full ${i < gameRef.current.lives ? 'bg-red-500' : 'bg-gray-700'}`}
//                     />
//                   ))}
//                 </div>
//                 <span className="text-xs text-gray-300 tracking-widest">{currentPhase}</span>
//               </div>
//             </div>
//           </div>
//         )}

//         <canvas
//           ref={canvasRef}
//           width={800}
//           height={400}
//           className="border-4 border-gray-800 rounded-lg shadow-2xl bg-black"
//         />
//       </div>
//     </div>
//   );
// };

// export default ParkourRunner;


//another file

//  const drawBackgroundBuilding = (building) => {
//       const gradient = ctx.createLinearGradient(building.x, 0, building.x, building.height);
//       gradient.addColorStop(0, '#1a1a2e');
//       gradient.addColorStop(1, '#0f0f1e');
      
//       ctx.fillStyle = gradient;
//       ctx.fillRect(building.x, game.groundY - building.height, building.width, building.height);
      
//       ctx.fillStyle = 'rgba(255, 235, 59, 0.4)';
//       const windowSize = 4;
//       const spacing = 12;
//       for (let i = spacing; i < building.height - spacing; i += spacing) {
//         for (let j = spacing; j < building.width - spacing; j += spacing) {
//           if (Math.random() > 0.4) {
//             ctx.fillRect(building.x + j, game.groundY - building.height + i, windowSize, windowSize);
//           }
//         }
//       }
//     };import React, { useState, useEffect, useRef } from 'react';

// const ParkourRunner = () => {
//   const canvasRef = useRef(null);
//   const [gameState, setGameState] = useState('menu');
//   const [score, setScore] = useState(0);
//   const [highScore, setHighScore] = useState(0);
  
//   const gameRef = useRef({
//     player: { 
//       x: 100, y: 0, vy: 0, vx: 0,
//       width: 30, height: 40, 
//       isJumping: false, rotation: 0, 
//       isDucking: false, jumpsRemaining: 2,
//       onPlatform: null
//     },
//     platforms: [],
//     obstacles: [],
//     clouds: [],
//     coins: [],
//     speed: 2,
//     baseSpeed: 2,
//     score: 0,
//     lives: 3,
//     invincible: false,
//     invincibleTimer: 0,
//     groundY: 0,
//     animationId: null,
//     particles: []
//   });

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;
    
//     const ctx = canvas.getContext('2d');
//     const game = gameRef.current;
//     game.groundY = canvas.height - 80;
//     game.player.y = game.groundY - game.player.height;

//     const initBackground = () => {
//       game.clouds = [];
      
//       for (let i = 0; i < 5; i++) {
//         game.clouds.push({
//           x: Math.random() * canvas.width,
//           y: 50 + Math.random() * 100,
//           width: 60 + Math.random() * 40,
//           speed: 0.2 + Math.random() * 0.3
//         });
//       }
//     };

//     const drawCloud = (cloud) => {
//       ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
//       ctx.beginPath();
//       ctx.arc(cloud.x, cloud.y, 20, 0, Math.PI * 2);
//       ctx.arc(cloud.x + 20, cloud.y - 10, 25, 0, Math.PI * 2);
//       ctx.arc(cloud.x + 40, cloud.y, 20, 0, Math.PI * 2);
//       ctx.fill();
//     };

//     const drawBackgroundBuilding = (building) => {
//       const gradient = ctx.createLinearGradient(building.x, 0, building.x, building.height);
//       gradient.addColorStop(0, '#1a1a2e');
//       gradient.addColorStop(1, '#0f0f1e');
      
//       ctx.fillStyle = gradient;
//       ctx.fillRect(building.x, game.groundY - building.height, building.width, building.height);
      
//       ctx.fillStyle = 'rgba(255, 235, 59, 0.4)';
//       const windowSize = 4;
//       const spacing = 12;
//       for (let i = spacing; i < building.height - spacing; i += spacing) {
//         for (let j = spacing; j < building.width - spacing; j += spacing) {
//           if (Math.random() > 0.4) {
//             ctx.fillRect(building.x + j, game.groundY - building.height + i, windowSize, windowSize);
//           }
//         }
//       }
//     };

//     const drawPlatform = (platform) => {
//       const gradient = ctx.createLinearGradient(platform.x, platform.y, platform.x, platform.y + platform.height);
      
//       if (platform.type === 'building') {
//         gradient.addColorStop(0, '#ff6b35');
//         gradient.addColorStop(1, '#d64a1a');
//         ctx.fillStyle = gradient;
//         ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
//         // Building details
//         ctx.fillStyle = '#ffeb3b';
//         const windows = Math.floor(platform.width / 20);
//         const floors = Math.floor(platform.height / 15);
//         for (let i = 0; i < floors; i++) {
//           for (let j = 0; j < windows; j++) {
//             if (Math.random() > 0.3) {
//               ctx.fillRect(platform.x + j * 20 + 5, platform.y + i * 15 + 5, 8, 8);
//             }
//           }
//         }
        
//         // Roof
//         ctx.fillStyle = '#8b4513';
//         ctx.fillRect(platform.x - 5, platform.y - 10, platform.width + 10, 10);
//       } else if (platform.type === 'pipe') {
//         gradient.addColorStop(0, '#4caf50');
//         gradient.addColorStop(1, '#2e7d32');
//         ctx.fillStyle = gradient;
//         ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
//         // Pipe rim
//         ctx.fillStyle = '#66bb6a';
//         ctx.fillRect(platform.x - 5, platform.y - 5, platform.width + 10, 10);
        
//         // Pipe shading
//         ctx.fillStyle = 'rgba(0,0,0,0.2)';
//         ctx.fillRect(platform.x + platform.width / 2, platform.y, platform.width / 2, platform.height);
//       } else {
//         gradient.addColorStop(0, '#8d6e63');
//         gradient.addColorStop(1, '#5d4037');
//         ctx.fillStyle = gradient;
//         ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
//         // Brick pattern
//         ctx.strokeStyle = '#3e2723';
//         ctx.lineWidth = 2;
//         for (let i = 0; i < platform.height; i += 15) {
//           ctx.beginPath();
//           ctx.moveTo(platform.x, platform.y + i);
//           ctx.lineTo(platform.x + platform.width, platform.y + i);
//           ctx.stroke();
//         }
//       }
      
//       // Platform top highlight
//       ctx.strokeStyle = 'rgba(255,255,255,0.3)';
//       ctx.lineWidth = 2;
//       ctx.beginPath();
//       ctx.moveTo(platform.x, platform.y);
//       ctx.lineTo(platform.x + platform.width, platform.y);
//       ctx.stroke();
//     };

//     const drawCoin = (coin) => {
//       const gradient = ctx.createRadialGradient(coin.x, coin.y, 2, coin.x, coin.y, coin.radius);
//       gradient.addColorStop(0, '#ffeb3b');
//       gradient.addColorStop(1, '#fbc02d');
//       ctx.fillStyle = gradient;
//       ctx.beginPath();
//       ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
//       ctx.fill();
      
//       ctx.strokeStyle = '#f57f17';
//       ctx.lineWidth = 2;
//       ctx.stroke();
      
//       ctx.fillStyle = '#f57f17';
//       ctx.font = 'bold 12px Arial';
//       ctx.textAlign = 'center';
//       ctx.fillText('$', coin.x, coin.y + 4);
//     };

//     const drawPlayer = () => {
//       const p = game.player;
//       const height = p.isDucking ? p.height * 0.6 : p.height;
//       const y = p.isDucking ? p.y + p.height * 0.4 : p.y;
      
//       // Invincibility flashing effect
//       if (game.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
//         return; // Skip drawing for flashing effect
//       }
      
//       ctx.save();
//       ctx.translate(p.x + p.width / 2, y + height / 2);
//       ctx.rotate(p.rotation);
      
//       // Shadow
//       ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
//       ctx.fillRect(-p.width / 2 + 2, height / 2 + 2, p.width, 4);
      
//       // Body
//       const bodyGradient = ctx.createLinearGradient(-p.width / 2, 0, p.width / 2, 0);
//       bodyGradient.addColorStop(0, game.invincible ? '#ffeb3b' : '#00ff88');
//       bodyGradient.addColorStop(1, game.invincible ? '#fbc02d' : '#00cc6a');
//       ctx.fillStyle = bodyGradient;
//       ctx.fillRect(-p.width / 2, -height / 2, p.width, height);
      
//       // Head
//       ctx.fillStyle = '#000';
//       ctx.fillRect(-p.width / 2 + 5, -height / 2 + 5, 15, 15);
      
//       // Eye
//       ctx.fillStyle = game.invincible ? '#ffeb3b' : '#00ff88';
//       ctx.fillRect(-p.width / 2 + 12, -height / 2 + 10, 4, 4);
      
//       // Limbs
//       if (!p.isJumping && !p.isDucking) {
//         const armSwing = Math.sin(Date.now() / 100) * 5;
//         ctx.strokeStyle = game.invincible ? '#ffeb3b' : '#00ff88';
//         ctx.lineWidth = 3;
//         ctx.beginPath();
//         ctx.moveTo(-5, 5);
//         ctx.lineTo(-10 - armSwing, 15);
//         ctx.moveTo(5, 5);
//         ctx.lineTo(10 + armSwing, 15);
//         ctx.stroke();
//       }
      
//       ctx.restore();
//     };

//     const drawObstacle = (obs) => {
//       if (obs.type === 'spike') {
//         const gradient = ctx.createLinearGradient(obs.x, obs.y, obs.x, obs.y + obs.height);
//         gradient.addColorStop(0, '#ff3366');
//         gradient.addColorStop(1, '#cc0033');
        
//         ctx.fillStyle = gradient;
//         ctx.beginPath();
//         ctx.moveTo(obs.x, obs.y + obs.height);
//         ctx.lineTo(obs.x + obs.width / 2, obs.y);
//         ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
//         ctx.closePath();
//         ctx.fill();
        
//         ctx.strokeStyle = '#fff';
//         ctx.lineWidth = 2;
//         ctx.stroke();
//       } else if (obs.type === 'enemy') {
//         const bobOffset = Math.sin(Date.now() / 200 + obs.x) * 3;
//         ctx.fillStyle = '#8b00ff';
//         ctx.fillRect(obs.x, obs.y + bobOffset, obs.width, obs.height);
        
//         // Eyes
//         ctx.fillStyle = '#ff3366';
//         ctx.fillRect(obs.x + 5, obs.y + bobOffset + 5, 6, 6);
//         ctx.fillRect(obs.x + obs.width - 11, obs.y + bobOffset + 5, 6, 6);
//       }
//     };

//     const spawnParticles = (x, y, count = 5, color = '#00ff88') => {
//       for (let i = 0; i < count; i++) {
//         game.particles.push({
//           x: x,
//           y: y,
//           vx: (Math.random() - 0.5) * 4,
//           vy: -Math.random() * 3 - 2,
//           life: 30,
//           color: color
//         });
//       }
//     };

//     const checkPlatformCollision = (p, platform) => {
//       return (
//         p.x + p.width > platform.x + 5 &&
//         p.x < platform.x + platform.width - 5 &&
//         p.y + p.height <= platform.y + 10 &&
//         p.y + p.height + p.vy >= platform.y &&
//         p.vy >= 0
//       );
//     };

//     const checkObstacleCollision = (obs) => {
//       const p = game.player;
//       const playerHeight = p.isDucking ? p.height * 0.6 : p.height;
//       const playerY = p.isDucking ? p.y + p.height * 0.4 : p.y;
      
//       return (
//         p.x + 5 < obs.x + obs.width - 5 &&
//         p.x + p.width - 5 > obs.x + 5 &&
//         playerY + playerHeight - 5 > obs.y
//       );
//     };

//     const checkCoinCollision = (coin) => {
//       const p = game.player;
//       const dx = (p.x + p.width / 2) - coin.x;
//       const dy = (p.y + p.height / 2) - coin.y;
//       const distance = Math.sqrt(dx * dx + dy * dy);
//       return distance < (coin.radius + 15);
//     };

//     const gameLoop = () => {
//       if (gameState !== 'playing') return;

//       ctx.clearRect(0, 0, canvas.width, canvas.height);
      
//       // Sky
//       const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
//       skyGradient.addColorStop(0, '#87ceeb');
//       skyGradient.addColorStop(1, '#b0e0e6');
//       ctx.fillStyle = skyGradient;
//       ctx.fillRect(0, 0, canvas.width, canvas.height);
      
//       // Clouds
//       game.clouds.forEach(cloud => {
//         cloud.x -= cloud.speed;
//         if (cloud.x < -cloud.width) {
//           cloud.x = canvas.width + 50;
//           cloud.y = 50 + Math.random() * 100;
//         }
//         drawCloud(cloud);
//       });
      
//       // Ground
//       const groundGradient = ctx.createLinearGradient(0, game.groundY, 0, canvas.height);
//       groundGradient.addColorStop(0, '#8bc34a');
//       groundGradient.addColorStop(1, '#689f38');
//       ctx.fillStyle = groundGradient;
//       ctx.fillRect(0, game.groundY, canvas.width, canvas.height - game.groundY);
      
//       // Ground pattern
//       ctx.fillStyle = '#7cb342';
//       for (let i = 0; i < canvas.width; i += 40) {
//         const offset = (i + game.score * 2) % 40;
//         ctx.fillRect(i - offset, game.groundY, 20, canvas.height - game.groundY);
//       }

//       // Player physics
//       const p = game.player;
//       p.vy += 0.6;
//       p.y += p.vy;
      
//       p.onPlatform = null;
//       let onGround = false;
      
//       // Check ground collision
//       if (p.y >= game.groundY - p.height) {
//         p.y = game.groundY - p.height;
//         p.vy = 0;
//         p.isJumping = false;
//         p.jumpsRemaining = 2;
//         p.rotation = 0;
//         onGround = true;
//       }
      
//       // Check platform collisions
//       game.platforms.forEach(platform => {
//         if (checkPlatformCollision(p, platform)) {
//           p.y = platform.y - p.height;
//           p.vy = 0;
//           p.isJumping = false;
//           p.jumpsRemaining = 2;
//           p.rotation = 0;
//           p.onPlatform = platform;
//           onGround = true;
//         }
//       });
      
//       if (!onGround && p.vy > 0) {
//         p.rotation += 0.08;
//       }

//       // Spawn platforms
//       if (game.platforms.length === 0 || game.platforms[game.platforms.length - 1].x < canvas.width - 200) {
//         const rand = Math.random();
//         const type = rand < 0.4 ? 'building' : rand < 0.7 ? 'pipe' : 'brick';
//         const height = 40 + Math.random() * 60;
//         const width = type === 'pipe' ? 50 : 80 + Math.random() * 40;
//         const yPos = game.groundY - height - (Math.random() * 80);
        
//         game.platforms.push({
//           x: canvas.width,
//           y: yPos,
//           width: width,
//           height: height,
//           type: type
//         });
        
//         // Spawn coin ABOVE platform (not inside it)
//         if (Math.random() > 0.5) {
//           game.coins.push({
//             x: canvas.width + width / 2,
//             y: yPos - 50 - (Math.random() * 40), // Position well above the platform
//             radius: 10
//           });
//         }
//       }

//       // Spawn obstacles
//       if (game.obstacles.length === 0 || game.obstacles[game.obstacles.length - 1].x < canvas.width - 300) {
//         const rand = Math.random();
//         const type = rand < 0.6 ? 'spike' : 'enemy';
        
//         game.obstacles.push({
//           x: canvas.width,
//           y: game.groundY - (type === 'spike' ? 35 : 30),
//           width: type === 'spike' ? 30 : 25,
//           height: type === 'spike' ? 35 : 30,
//           type: type
//         });
//       }

//       // Update and draw platforms
//       game.platforms = game.platforms.filter(platform => {
//         platform.x -= game.speed;
//         if (platform.x + platform.width > 0) {
//           drawPlatform(platform);
//           return true;
//         }
//         return false;
//       });

//       // Update and draw coins
//       game.coins = game.coins.filter(coin => {
//         coin.x -= game.speed;
        
//         if (checkCoinCollision(coin)) {
//           game.score += 50;
//           spawnParticles(coin.x, coin.y, 8, '#ffeb3b');
//           return false;
//         }
        
//         if (coin.x > -20) {
//           drawCoin(coin);
//           return true;
//         }
//         return false;
//       });

//       // Update and draw obstacles
//       game.obstacles = game.obstacles.filter(obs => {
//         obs.x -= game.speed;
        
//         if (!game.invincible && checkObstacleCollision(obs)) {
//           game.lives--;
//           spawnParticles(p.x + p.width / 2, p.y + p.height / 2, 15, '#ff3366');
          
//           if (game.lives <= 0) {
//             setGameState('gameover');
//             if (game.score > highScore) {
//               setHighScore(game.score);
//             }
//           } else {
//             // Make player invincible for 2 seconds
//             game.invincible = true;
//             game.invincibleTimer = 120; // 2 seconds at 60fps
//           }
//           return false; // Remove obstacle after hit
//         }
        
//         if (obs.x + obs.width > 0) {
//           drawObstacle(obs);
//           return true;
//         } else {
//           game.score += 10;
//           return false;
//         }
//       });
      
//       // Update invincibility timer
//       if (game.invincible) {
//         game.invincibleTimer--;
//         if (game.invincibleTimer <= 0) {
//           game.invincible = false;
//         }
//       }

//       // Update and draw particles
//       game.particles = game.particles.filter(particle => {
//         particle.x += particle.vx;
//         particle.y += particle.vy;
//         particle.vy += 0.2;
//         particle.life--;
        
//         ctx.fillStyle = particle.color ? `${particle.color}${Math.floor(particle.life / 30 * 255).toString(16).padStart(2, '0')}` : `rgba(0, 255, 136, ${particle.life / 30})`;
//         ctx.fillRect(particle.x, particle.y, 4, 4);
        
//         return particle.life > 0;
//       });

//       drawPlayer();

//       // Speed increases
//       game.speed = game.baseSpeed + (game.score / 1000);

//       // UI
//       ctx.fillStyle = '#000';
//       ctx.font = 'bold 28px Arial';
//       ctx.fillText(`SCORE: ${game.score}`, 20, 40);
      
//       ctx.font = 'bold 16px Arial';
//       ctx.fillStyle = '#333';
//       ctx.fillText(`SPEED: ${game.speed.toFixed(1)}x`, 20, 65);
      
//       ctx.fillStyle = game.player.jumpsRemaining === 2 ? '#00ff88' : game.player.jumpsRemaining === 1 ? '#ffeb3b' : '#ff3366';
//       ctx.fillText(`JUMPS: ${'★'.repeat(game.player.jumpsRemaining)}${'☆'.repeat(2 - game.player.jumpsRemaining)}`, 20, 85);
      
//       // Lives display
//       ctx.fillStyle = '#ff3366';
//       ctx.font = 'bold 20px Arial';
//       ctx.fillText('LIVES:', canvas.width - 150, 35);
//       for (let i = 0; i < game.lives; i++) {
//         ctx.fillStyle = '#ff3366';
//         ctx.beginPath();
//         ctx.arc(canvas.width - 90 + (i * 30), 28, 8, 0, Math.PI * 2);
//         ctx.fill();
//       }

//       setScore(game.score);
//       game.animationId = requestAnimationFrame(gameLoop);
//     };

//     const handleKeyPress = (e) => {
//       if (gameState === 'playing') {
//         if (e.code === 'Space' || e.code === 'ArrowUp') {
//           e.preventDefault();
//           jump();
//         } else if (e.code === 'ArrowDown') {
//           e.preventDefault();
//           game.player.isDucking = true;
//         }
//       }
//     };

//     const handleKeyUp = (e) => {
//       if (e.code === 'ArrowDown') {
//         game.player.isDucking = false;
//       }
//     };

//     const handleClick = () => {
//       if (gameState === 'playing') {
//         jump();
//       }
//     };

//     const jump = () => {
//       if (game.player.jumpsRemaining > 0 && !game.player.isDucking) {
//         game.player.vy = -12;
//         game.player.isJumping = true;
//         game.player.jumpsRemaining--;
        
//         if (game.player.jumpsRemaining === 0) {
//           spawnParticles(game.player.x + game.player.width / 2, game.player.y + game.player.height, 8);
//         }
//       }
//     };

//     window.addEventListener('keydown', handleKeyPress);
//     window.addEventListener('keyup', handleKeyUp);
//     canvas.addEventListener('click', handleClick);

//     if (gameState === 'playing') {
//       game.score = 0;
//       game.lives = 3;
//       game.invincible = false;
//       game.invincibleTimer = 0;
//       game.speed = 2;
//       game.baseSpeed = 2;
//       game.platforms = [];
//       game.obstacles = [];
//       game.coins = [];
//       game.particles = [];
//       game.player.y = game.groundY - game.player.height;
//       game.player.vy = 0;
//       game.player.isJumping = false;
//       game.player.isDucking = false;
//       game.player.jumpsRemaining = 2;
//       game.player.rotation = 0;
//       game.player.onPlatform = null;
//       initBackground();
//       gameLoop();
//     }

//     return () => {
//       window.removeEventListener('keydown', handleKeyPress);
//       window.removeEventListener('keyup', handleKeyUp);
//       canvas.removeEventListener('click', handleClick);
//       if (game.animationId) {
//         cancelAnimationFrame(game.animationId);
//       }
//     };
//   }, [gameState, highScore]);

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-400 to-blue-200">
//       <div className="relative">
//         {gameState === 'menu' && (
//           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-90 z-10 rounded-lg">
//             <h1 className="text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400 mb-4 animate-pulse">
//               PARKOUR
//             </h1>
//             <p className="text-xl text-gray-300 mb-2">SPACE/CLICK: Jump (Double Jump!)</p>
//             <p className="text-xl text-gray-300 mb-2">DOWN ARROW: Duck</p>
//             <p className="text-lg text-yellow-300 mb-8">Run over buildings & collect coins!</p>
//             <button
//               onClick={() => setGameState('playing')}
//               className="px-12 py-4 bg-gradient-to-r from-green-500 to-cyan-500 text-black text-2xl font-bold rounded-lg hover:from-green-400 hover:to-cyan-400 transition-all transform hover:scale-105 shadow-lg"
//             >
//               START
//             </button>
//             {highScore > 0 && (
//               <p className="text-green-400 mt-6 text-lg">High Score: {highScore}</p>
//             )}
//           </div>
//         )}

//         {gameState === 'gameover' && (
//           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-90 z-10 rounded-lg">
//             <h1 className="text-6xl font-bold text-red-500 mb-4">GAME OVER</h1>
//             <p className="text-3xl text-white mb-2">Score: {score}</p>
//             <p className="text-xl text-green-400 mb-8">High Score: {highScore}</p>
//             <button
//               onClick={() => setGameState('playing')}
//               className="px-12 py-4 bg-gradient-to-r from-green-500 to-cyan-500 text-black text-2xl font-bold rounded-lg hover:from-green-400 hover:to-cyan-400 transition-all transform hover:scale-105 shadow-lg"
//             >
//               RETRY
//             </button>
//           </div>
//         )}

//         <canvas
//           ref={canvasRef}
//           width={800}
//           height={400}
//           className="border-4 border-green-500 rounded-lg shadow-2xl"
//         />
        
//         <div className="mt-4 text-center text-gray-700 text-sm font-semibold">
//           Jump on buildings like Super Mario! | Collect coins for bonus points!
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ParkourRunner;