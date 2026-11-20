import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import './Hero.css';

const Hero = () => {
  const canvasRef = useRef(null);
  const contentRef = useRef(null);
  const { isAuthenticated, user } = useAuth(); // Get authentication status and user info
  const navigate = useNavigate(); // Get navigate function

  useEffect(() => {
    const canvas = canvasRef.current;
    const contentArea = contentRef.current;
    if (!canvas || !contentArea) return;

    const ctx = canvas.getContext('2d', {
      alpha: true,
      desynchronized: true,
      willReadFrequently: false
    });

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const stars = [];
    const shootingStars = [];
    const starCount = 200;
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

    // Moon object
    const moon = {
      x: canvas.width * 0.85,
      y: canvas.height * 0.15,
      radius: 40,

      draw() {
        ctx.save();

        const gradient = ctx.createRadialGradient(
          this.x, this.y, this.radius * 0.5,
          this.x, this.y, this.radius * 2
        );

        if (isDark) {
          gradient.addColorStop(0, 'rgba(255, 255, 230, 0.3)');
          gradient.addColorStop(0.5, 'rgba(200, 220, 255, 0.1)');
          gradient.addColorStop(1, 'rgba(200, 220, 255, 0)');
        } else {
          gradient.addColorStop(0, 'rgba(255, 255, 200, 0.2)');
          gradient.addColorStop(0.5, 'rgba(180, 200, 230, 0.08)');
          gradient.addColorStop(1, 'rgba(180, 200, 230, 0)');
        }

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 30;
        ctx.shadowColor = isDark ? 'rgba(255, 255, 230, 0.6)' : 'rgba(255, 255, 200, 0.5)';
        ctx.fillStyle = isDark ? 'rgba(240, 240, 220, 0.95)' : 'rgba(230, 230, 200, 0.85)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = isDark ? 'rgba(200, 200, 180, 0.3)' : 'rgba(180, 180, 160, 0.25)';

        ctx.beginPath();
        ctx.arc(this.x - 10, this.y - 8, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x + 12, this.y + 5, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 15, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
    };

    // Static background stars with non-uniform distribution
    class Star {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 1.5 + 0.5;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.twinkleSpeed = Math.random() * 0.06 + 0.05;
        this.twinklePhase = Math.random() * Math.PI * 2;
      }

      update() {
        this.twinklePhase += this.twinkleSpeed;
      }

      draw() {
        const twinkle = Math.sin(this.twinklePhase) * 0.5 + 0.7;
        const opacity = this.opacity * twinkle;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(200, 230, 255, ${opacity})`
          : `rgba(150, 200, 240, ${opacity})`;

        ctx.shadowBlur = 3 + (twinkle * 4);
        ctx.shadowColor = isDark
          ? `rgba(200, 230, 255, ${opacity * 0.8})`
          : `rgba(150, 200, 240, ${opacity * 0.8})`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      distanceTo(other) {
        const dx = this.x - other.x;
        const dy = this.y - other.y;
        return Math.sqrt(dx * dx + dy * dy);
      }
    }

    // Shooting star class
    class ShootingStar {
      constructor() {
        const edge = Math.floor(Math.random() * 4);

        if (edge === 0) {
          this.x = Math.random() * canvas.width;
          this.y = -50;
          this.vx = (Math.random() - 0.5) * 8;
          this.vy = Math.random() * 6 + 8;
        } else if (edge === 1) {
          this.x = canvas.width + 50;
          this.y = Math.random() * canvas.height;
          this.vx = -(Math.random() * 6 + 8);
          this.vy = (Math.random() - 0.5) * 8;
        } else if (edge === 2) {
          this.x = -50;
          this.y = Math.random() * canvas.height;
          this.vx = Math.random() * 6 + 8;
          this.vy = (Math.random() - 0.5) * 8;
        } else {
          this.x = Math.random() * canvas.width * 0.3;
          this.y = -50;
          this.vx = Math.random() * 6 + 6;
          this.vy = Math.random() * 6 + 6;
        }

        this.baseVx = this.vx;
        this.baseVy = this.vy;
        this.progress = 0;

        this.tailLength = Math.random() * 80 + 100;
        this.opacity = 1;
        this.life = 1;
        this.fadeSpeed = Math.random() * 0.004 + 0.003;
        this.thickness = Math.random() * 2 + 1.5;
      }

      update() {
        this.progress += 0.02;
        const easing = Math.min(this.progress, 1);

        this.x += this.vx * easing;
        this.y += this.vy * easing;
        this.life -= this.fadeSpeed;
        this.opacity = this.life;
      }

      draw() {
        if (this.opacity <= 0) return;

        const gradient = ctx.createLinearGradient(
          this.x,
          this.y,
          this.x - this.vx * (this.tailLength / 4.5),
          this.y - this.vy * (this.tailLength / 4.5)
        );

        if (isDark) {
          gradient.addColorStop(0, `rgba(255, 255, 255, ${this.opacity})`);
          gradient.addColorStop(0.2, `rgba(220, 240, 255, ${this.opacity * 0.95})`);
          gradient.addColorStop(0.5, `rgba(180, 230, 255, ${this.opacity * 0.7})`);
          gradient.addColorStop(1, `rgba(180, 230, 255, 0)`);
        } else {
          gradient.addColorStop(0, `rgba(255, 255, 255, ${this.opacity})`);
          gradient.addColorStop(0.2, `rgba(200, 230, 255, ${this.opacity * 0.9})`);
          gradient.addColorStop(0.5, `rgba(150, 200, 240, ${this.opacity * 0.65})`);
          gradient.addColorStop(1, `rgba(150, 200, 240, 0)`);
        }

        ctx.save();

        ctx.strokeStyle = gradient;
        ctx.lineWidth = this.thickness;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 25 * this.opacity;
        ctx.shadowColor = isDark
          ? `rgba(200, 240, 255, ${this.opacity * 0.9})`
          : `rgba(150, 220, 255, ${this.opacity * 0.8})`;

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(
          this.x - this.vx * (this.tailLength / 4.5),
          this.y - this.vy * (this.tailLength / 4.5)
        );
        ctx.stroke();

        ctx.shadowBlur = 30 * this.opacity;
        ctx.shadowColor = isDark
          ? `rgba(255, 255, 255, ${this.opacity})`
          : `rgba(255, 255, 255, ${this.opacity * 0.95})`;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.thickness * 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();

        ctx.shadowBlur = 15 * this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.thickness * 0.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();

        ctx.restore();
      }

      isDead() {
        return this.life <= 0 ||
          this.x < -300 || this.x > canvas.width + 300 ||
          this.y < -300 || this.y > canvas.height + 300;
      }
    }

    // Create stars with minimum distance constraint
    const minDistance = 40;
    let attempts = 0;
    const maxAttempts = starCount * 20;

    while (stars.length < starCount && attempts < maxAttempts) {
      const newStar = new Star();
      let tooClose = false;

      for (let existingStar of stars) {
        if (newStar.distanceTo(existingStar) < minDistance) {
          tooClose = true;
          break;
        }
      }

      const moonDist = Math.sqrt(
        Math.pow(newStar.x - moon.x, 2) + Math.pow(newStar.y - moon.y, 2)
      );
      if (moonDist < moon.radius + 50) {
        tooClose = true;
      }

      if (!tooClose) {
        stars.push(newStar);
      }

      attempts++;
    }

    let animationFrameId;
    let lastTime = 0;
    let lastShootingStarTime = 0;
    const fps = 60;
    const fpsInterval = 1000 / fps;
    const shootingStarInterval = 4000;

    function animate(currentTime) {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = currentTime - lastTime;
      if (elapsed < fpsInterval) return;

      lastTime = currentTime - (elapsed % fpsInterval);

      if (shootingStars.length === 0) {
        if (currentTime - lastShootingStarTime > shootingStarInterval) {
          shootingStars.push(new ShootingStar());
          lastShootingStarTime = currentTime;
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      moon.draw();

      stars.forEach(star => {
        star.update();
        star.draw();
      });

      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        star.update();
        star.draw();

        if (star.isDead()) {
          shootingStars.splice(i, 1);
        }
      }
    }

    animate(0);

    let resizeTimeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        moon.x = canvas.width * 0.85;
        moon.y = canvas.height * 0.15;

        stars.length = 0;

        let attempts = 0;
        const maxAttempts = starCount * 20;

        while (stars.length < starCount && attempts < maxAttempts) {
          const newStar = new Star();
          let tooClose = false;

          for (let existingStar of stars) {
            if (newStar.distanceTo(existingStar) < minDistance) {
              tooClose = true;
              break;
            }
          }

          const moonDist = Math.sqrt(
            Math.pow(newStar.x - moon.x, 2) + Math.pow(newStar.y - moon.y, 2)
          );
          if (moonDist < moon.radius + 50) {
            tooClose = true;
          }

          if (!tooClose) {
            stars.push(newStar);
          }

          attempts++;
        }
      }, 250);
    };

    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      clearTimeout(resizeTimeout);
    };
  }, []);

  // ✅ Updated navigation handler for Get Started button
  const handleGetStarted = () => {
    if (isAuthenticated) {
      if (user && user.role === 'admin') {
        navigate('/admin'); // Admin goes to admin panel
      } else {
        navigate('/create'); // Normal users go to create post
      }
    } else {
      navigate('/auth'); // Not logged in → Sign In/Sign Up
    }
  };

  return (
    <section className="hero">
      <canvas ref={canvasRef} className="hero-canvas" />

      <div className="container">
        <motion.div
          ref={contentRef}
          className="hero-content"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            ✨ Welcome to the Future of Tech Blogging
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            Where Innovation <span className="hero-gradient-wave">Takes Flight</span>
          </motion.h1>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
          >
            Dive deep into technology trends, discover expert insights, explore developer tutorials, and join developers shaping the future of digital innovation.
          </motion.p>

          <motion.div
            className="hero-buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
          >
            {/* ✅ Updated button with smart routing handler */}
            <button
              onClick={handleGetStarted}
              className="btn btn-primary btn-lg"
            >
              <span>Get Started</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <Link to="/explore" className="btn btn-secondary btn-lg">
              <span>Explore Posts</span>
            </Link>
          </motion.div>
        </motion.div>
      </div>

      <div className="hero-gradient-overlay"></div>
    </section>
  );
};

export default Hero;
