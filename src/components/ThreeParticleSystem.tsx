import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { Hands } from '@mediapipe/hands';
import type { Results } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';
import './ThreeParticleSystem.scss';

interface ParticleSystemProps {
  onParticlesScattered?: () => void;
  onHandGesture?: (gesture: string) => void;
  onNavigate?: () => void;
}

const ThreeParticleSystem: React.FC<ParticleSystemProps> = ({ 
  onParticlesScattered, 
  onHandGesture,
  onNavigate
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const sceneRef = useRef<THREE.Scene | undefined>(undefined);
  const rendererRef = useRef<THREE.WebGLRenderer | undefined>(undefined);
  const cameraRef = useRef<THREE.PerspectiveCamera | undefined>(undefined);
  const particlesRef = useRef<THREE.Points | undefined>(undefined);
  const particleGeometryRef = useRef<THREE.BufferGeometry | undefined>(undefined);
  const animationIdRef = useRef<number | undefined>(undefined);
  const handsRef = useRef<Hands | undefined>(undefined);
  const cameraUtilsRef = useRef<Camera | undefined>(undefined);
  
  // 手部位置跟踪引用
  const handPositionRef = useRef<{ x: number; y: number; timestamp: number } | null>(null);
  const swipeDirectionRef = useRef<string>('');
  const recentPositionsRef = useRef<{ x: number; y: number; timestamp: number }[]>([]);
  const [swipeDetected, setSwipeDetected] = useState<boolean>(false);
  
  // 状态变量
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isHandDetected, setIsHandDetected] = useState<boolean>(false);
  const [currentScale, setCurrentScale] = useState<number>(1);
  const [isScattered, setIsScattered] = useState<boolean>(false);
  const [showInspiration, setShowInspiration] = useState<boolean>(false);
  const [inspirationText, setInspirationText] = useState<string>('');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  
  // 检测左滑手势
  const detectLeftSwipeGesture = useCallback((currentHandPos: { x: number; y: number; timestamp: number }) => {
    // 添加到最近位置记录
    recentPositionsRef.current.push(currentHandPos);
    
    // 只保留最近1秒的位置记录
    const oneSecondAgo = Date.now() - 1000;
    recentPositionsRef.current = recentPositionsRef.current.filter(pos => pos.timestamp > oneSecondAgo);
    
    // 如果有足够的位置点，计算总体移动趋势
    if (recentPositionsRef.current.length >= 3) {
      const oldestPos = recentPositionsRef.current[0];
      const newestPos = recentPositionsRef.current[recentPositionsRef.current.length - 1];
      
      const timeDiff = newestPos.timestamp - oldestPos.timestamp;
      const xDiff = oldestPos.x - newestPos.x; // 左滑时为正值
      const yDiff = Math.abs(oldestPos.y - newestPos.y);
      
      // 添加调试日志
      console.log('左滑手势检测:', {
        positionCount: recentPositionsRef.current.length,
        xDiff,
        yDiff,
        timeDiff,
        threshold: xDiff > 0.2 && yDiff < 0.25 && timeDiff > 100 && timeDiff < 1000
      });
      
      // 判断左滑条件：
      // 1. 水平移动距离大于阈值 (0.2)
      // 2. 垂直移动较小 (小于0.25)
      // 3. 移动速度适中 (100-1000ms内完成)
      if (xDiff > 0.2 && yDiff < 0.25 && timeDiff > 100 && timeDiff < 1000) {
        console.log('左滑手势检测成功!');
        swipeDirectionRef.current = 'left';
        setSwipeDetected(true);
        
        // 触发跳转，确保只触发一次
        if (onNavigate && !isNavigating) {
          console.log('触发导航回调');
          setIsNavigating(true);
          // 添加平滑过渡效果
          setTimeout(() => {
            onNavigate();
          }, 500);
        }
        
        // 清空位置记录，防止重复触发
        recentPositionsRef.current = [];
        
        // 2秒后重置滑动检测状态
        setTimeout(() => {
          setSwipeDetected(false);
        }, 2000);
        
        return true;
      }
    }
    
    return false;
  }, [onNavigate, isNavigating]);
  
  // 正能量文案库
  const inspirationQuotes = React.useMemo(() => [
    "每一步都是进步，继续加油！",
    "你比昨天更强大了！",
    "坚持就是胜利！",
    "相信自己，你是最棒的！",
    "今天的努力是明天的收获！",
    "梦想不会逃跑，逃跑的永远是自己！",
    "成功路上并不拥挤，因为坚持的人不多！",
    "你的潜力无限，继续探索！",
    "困难是成长的阶梯！",
    "每一次尝试都值得骄傲！",
    "你的努力终将开花结果！",
    "勇敢面对，一切都会好起来！",
    "今天的你，比昨天更接近目标！",
    "保持微笑，好运自然来！",
    "你的坚持，终将美好！",
    "每一次挑战都是成长的机会！",
    "相信自己，没有什么不可能！",
    "今天的汗水，是明天的微笑！",
    "你的梦想值得全力以赴！",
    "成功属于坚持到底的人！",
    "你拥有改变一切的力量！",
    "今天的努力，明天的实力！",
    "勇敢追梦，永不放弃！",
    "你的潜力超乎想象！",
    "每一次进步都值得庆祝！",
    "坚持梦想，未来可期！",
    "你的努力，时间看得见！",
    "今天的付出，明天的收获！",
    "相信自己，你就是奇迹！",
    "每一次尝试都是向成功迈进！",
    "你的坚持，终将闪耀！",
    "今天的你，已经很棒了！",
    "继续前进，成功就在前方！",
    "你的努力，终将被看见！",
    "每一次挑战都让你更强大！",
    "相信自己，你可以做到！",
    "今天的汗水，明天的成就！",
    "你的梦想，值得坚持！",
    "每一次努力都不会白费！",
    "你的潜力，等待绽放！",
    "今天的坚持，明天的成功！",
    "相信自己，你很优秀！",
    "每一次进步都是胜利！",
    "你的努力，终有回报！",
    "今天的挑战，明天的经验！",
    "相信自己，你无所不能！",
    "每一次尝试都值得鼓励！",
    "你的坚持，终将被认可！",
    "今天的付出，明天的成果！",
    "相信自己，你是最棒的！",
    "每一次努力都是投资！",
    "你的潜力，无限可能！",
    "今天的汗水，明天的辉煌！",
    "相信自己，你可以的！",
    "每一次挑战都是机遇！",
    "你的坚持，终将辉煌！",
    "今天的努力，明天的成功！",
    "相信自己，你很了不起！",
    "每一次进步都值得赞美！",
    "你的努力，终将闪耀！",
    "今天的挑战，明天的成长！",
    "相信自己，你无所畏惧！",
    "每一次尝试都是勇气！",
    "你的坚持，终将美好！",
    "今天的付出，明天的收获！",
    "相信自己，你潜力无限！",
    "每一次努力都是积累！",
    "你的梦想，终将实现！",
    "今天的汗水，明天的微笑！",
    "相信自己，你可以做到！",
    "每一次挑战都是历练！",
    "你的坚持，终将被看见！",
    "今天的努力，明天的实力！",
    "相信自己，你很优秀！",
    "每一次进步都是突破！",
    "你的努力，终将被认可！",
    "今天的挑战，明天的智慧！",
    "相信自己，你无所不能！",
    "每一次尝试都是探索！",
    "你的坚持，终将精彩！",
    "今天的付出，明天的成就！",
    "相信自己，你是最棒的！",
    "每一次努力都是成长！",
    "你的潜力，等待爆发！",
    "今天的汗水，明天的成功！",
    "相信自己，你可以的！",
    "每一次挑战都是机会！",
    "你的坚持，终将卓越！",
    "今天的努力，明天的辉煌！",
    "相信自己，你很了不起！",
    "每一次进步都是飞跃！",
    "你的努力，终将被赞美！",
    "今天的挑战，明天的经验！",
    "相信自己，你无所畏惧！",
    "每一次尝试都是创新！",
    "你的坚持，终将完美！",
    "今天的付出，明天的成果！",
    "相信自己，你潜力无限！",
    "每一次努力都是沉淀！",
    "你的梦想，终将绽放！",
    "今天的汗水，明天的微笑！",
    "相信自己，你可以做到！",
    "每一次挑战都是历练！",
    "你的坚持，终将被看见！",
    "今天的努力，明天的实力！",
    "相信自己，你很优秀！",
    "每一次进步都是突破！",
    "你的努力，终将被认可！",
    "今天的挑战，明天的智慧！",
    "相信自己，你无所不能！",
    "每一次尝试都是探索！",
    "你的坚持，终将美好！",
    "今天的付出，明天的收获！",
    "相信自己，你潜力无限！",
    "每一次努力都是积累！",
    "你的梦想，终将实现！",
    "今天的汗水，明天的成功！",
    "相信自己，你可以的！",
    "每一次挑战都是机遇！",
    "你的坚持，终将辉煌！",
    "今天的努力，明天的成就！",
    "相信自己，你很了不起！",
    "每一次进步都是胜利！",
    "你的努力，终将被赞美！",
    "今天的挑战，明天的成长！",
    "相信自己，你无所畏惧！",
    "每一次尝试都是勇气！",
    "你的坚持，终将完美！",
    "今天的付出，明天的成果！",
    "相信自己，你是最棒的！",
    "每一次努力都是投资！",
    "你的潜力，无限可能！",
    "今天的汗水，明天的辉煌！",
    "相信自己，你可以的！"
  ], []);

  // 创建土星形状的粒子
  const createSaturnParticles = useCallback(() => {
    const particleCount = 5000;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    
    // 土星参数
    const saturnRadius = 2;
    const ringInnerRadius = 2.5;
    const ringOuterRadius = 4;
    const ringParticleCount = Math.floor(particleCount * 0.7); // 70%的粒子用于环
    
    // 创建土星环粒子
    for (let i = 0; i < ringParticleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = ringInnerRadius + Math.random() * (ringOuterRadius - ringInnerRadius);
      const height = (Math.random() - 0.5) * 0.1; // 环的厚度
      
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
      
      // 环的颜色 - 金色到橙色的渐变
      const colorIntensity = 0.5 + Math.random() * 0.5;
      colors[i * 3] = colorIntensity; // R
      colors[i * 3 + 1] = colorIntensity * 0.7; // G
      colors[i * 3 + 2] = colorIntensity * 0.2; // B
      
      sizes[i] = Math.random() * 2 + 1;
    }
    
    // 创建土星球体粒子
    for (let i = ringParticleCount; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = saturnRadius * (0.9 + Math.random() * 0.1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      // 球体的颜色 - 土黄色
      const colorIntensity = 0.6 + Math.random() * 0.4;
      colors[i * 3] = colorIntensity * 0.8; // R
      colors[i * 3 + 1] = colorIntensity * 0.6; // G
      colors[i * 3 + 2] = colorIntensity * 0.3; // B
      
      sizes[i] = Math.random() * 2 + 1;
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    return geometry;
  }, []);

  // 粒子散开效果
  const scatterParticles = useCallback(() => {
    if (!particlesRef.current || !particleGeometryRef.current) return;
    
    setIsScattered(true);
    
    const positions = particleGeometryRef.current.attributes.position.array as Float32Array;
    
    // 散开动画
    const scatterAnimation = () => {
      for (let i = 0; i < positions.length; i += 3) {
        const randomX = (Math.random() - 0.5) * 20;
        const randomY = (Math.random() - 0.5) * 20;
        const randomZ = (Math.random() - 0.5) * 20;
        
        positions[i] += randomX;
        positions[i + 1] += randomY;
        positions[i + 2] += randomZ;
      }
      
      particleGeometryRef.current!.attributes.position.needsUpdate = true;
      
      // 显示随机正能量文案
      const randomQuote = inspirationQuotes[Math.floor(Math.random() * inspirationQuotes.length)];
      setInspirationText(randomQuote);
      setShowInspiration(true);
      
      if (onParticlesScattered) {
        onParticlesScattered();
      }
    };
    
    scatterAnimation();
  }, [inspirationQuotes, onParticlesScattered]);

  // 重置粒子
  const resetParticles = useCallback(() => {
    if (!particlesRef.current || !particleGeometryRef.current) return;
    
    setIsScattered(false);
    setShowInspiration(false);
    
    // 重新创建土星粒子
    const newGeometry = createSaturnParticles();
    particlesRef.current.geometry.dispose();
    particlesRef.current.geometry = newGeometry;
    particleGeometryRef.current = newGeometry;
  }, [createSaturnParticles]);

  // 初始化Three.js场景
  const initThreeScene = useCallback(() => {
    if (!mountRef.current) return;
    
    // 创建场景
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;
    
    // 创建相机
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 8;
    cameraRef.current = camera;
    
    // 创建渲染器
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    // 创建粒子系统
    const particleGeometry = createSaturnParticles();
    particleGeometryRef.current = particleGeometry;
    
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.8,
      sizeAttenuation: true
    });
    
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    particlesRef.current = particles;
    scene.add(particles);
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
    
    // 添加点光源
    const pointLight = new THREE.PointLight(0xffffff, 1, 100);
    pointLight.position.set(10, 10, 10);
    scene.add(pointLight);
    
    // 处理窗口大小变化
    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [createSaturnParticles]);

  // 初始化MediaPipe手部检测
  const initHandDetection = useCallback(() => {
    if (!videoRef.current) return;
    
    const hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      }
    });
    
    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });
    
    hands.onResults((results: Results) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        setIsHandDetected(true);
        const landmarks = results.multiHandLandmarks[0];
        
        // 计算手势张合程度（使用拇指和食指的距离）
        const thumb = landmarks[4];
        const indexFinger = landmarks[8];
        const distance = Math.sqrt(
          Math.pow(thumb.x - indexFinger.x, 2) + 
          Math.pow(thumb.y - indexFinger.y, 2)
        );
        
        // 将距离映射到缩放比例 (0.1 到 2.0)
        const scale = Math.max(0.1, Math.min(2.0, distance * 3));
        setCurrentScale(scale);
        
        // 检测手势是否完全张开（触发粒子散开）
        if (distance > 0.3 && !isScattered) {
          scatterParticles();
        }
        
        // 检测手势是否闭合（重置粒子）
        if (distance < 0.1 && isScattered) {
          resetParticles();
        }
        
        if (onHandGesture) {
          const gesture = distance > 0.2 ? 'open' : 'closed';
          onHandGesture(gesture);
        }
        
        // 检测左滑手势
        // 使用食指位置作为手部位置参考
        const currentHandPos = {
          x: landmarks[8].x,
          y: landmarks[8].y,
          timestamp: Date.now()
        };
        
        // 添加调试日志
        console.log('手部位置:', currentHandPos);
        
        // 使用新的手势检测函数
        detectLeftSwipeGesture(currentHandPos);
        
        // 更新手部位置
        handPositionRef.current = currentHandPos;
      } else {
        setIsHandDetected(false);
        // 重置手部位置跟踪
        handPositionRef.current = null;
        swipeDirectionRef.current = '';
      }
    });
    
    handsRef.current = hands;
    
    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (handsRef.current && videoRef.current) {
          await handsRef.current.send({ image: videoRef.current });
        }
      },
      width: 640,
      height: 480
    });
    
    cameraUtilsRef.current = camera;
    camera.start();
    
    return () => {
      if (cameraUtilsRef.current) {
        cameraUtilsRef.current.stop();
      }
    };
  }, [isScattered, onHandGesture, scatterParticles, resetParticles, onNavigate, isNavigating]);

  // 动画循环
  const animate = useCallback(() => {
    if (!sceneRef.current || !rendererRef.current || !cameraRef.current) return;
    
    // 旋转粒子系统
    if (particlesRef.current) {
      particlesRef.current.rotation.y += 0.005;
      particlesRef.current.rotation.x += 0.002;
    }
    
    // 根据手势缩放粒子系统
    if (particlesRef.current && currentScale !== 1) {
      particlesRef.current.scale.set(currentScale, currentScale, currentScale);
    }
    
    rendererRef.current.render(sceneRef.current, cameraRef.current);
  }, [currentScale]);

  // 切换全屏
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // 初始化
  useEffect(() => {
    const cleanupThree = initThreeScene();
    
    // 等待Three.js初始化完成后初始化手部检测
    setTimeout(() => {
      setIsLoading(false);
      const cleanupHand = initHandDetection();
      
      return () => {
        if (cleanupHand) cleanupHand();
      };
    }, 1000);
    
    return () => {
      if (cleanupThree) cleanupThree();
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [initThreeScene, initHandDetection]);

  // 键盘事件处理 - 用于调试和备用触发方式
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      // 按空格键或左箭头键触发导航
      if ((event.code === 'Space' || event.code === 'ArrowLeft') && onNavigate && !isNavigating) {
        console.log('键盘触发导航');
        setIsNavigating(true);
        setTimeout(() => {
          onNavigate();
        }, 500);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [onNavigate, isNavigating]);

  // 启动动画循环
  useEffect(() => {
    const runAnimation = () => {
      animate();
      animationIdRef.current = requestAnimationFrame(runAnimation);
    };
    
    runAnimation();
    
    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [animate]);

  return (
    <div className="particle-system-container">
      {/* 加载状态 */}
      {isLoading && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>正在初始化3D粒子系统...</p>
        </div>
      )}
      
      {/* Three.js挂载点 */}
      <div ref={mountRef} className="three-mount"></div>
      
      {/* 隐藏的视频元素用于手部检测 */}
      <video ref={videoRef} className="hidden-video" playsInline></video>
      
      {/* 手势检测状态指示器 */}
      <div className={`hand-indicator ${isHandDetected ? 'detected' : ''}`}>
        <div className="indicator-dot"></div>
        <span>{isHandDetected ? '手势检测中' : '未检测到手势'}</span>
      </div>
      
      {/* 手势状态详情 */}
      {isHandDetected && (
        <div className="gesture-status">
          <div className="status-item">
            <div className="status-label">手势状态:</div>
            <div className="status-value">{swipeDetected ? '左滑检测成功' : '等待左滑手势'}</div>
          </div>
          <div className="status-item">
            <div className="status-label">位置点数:</div>
            <div className="status-value">{recentPositionsRef.current.length}</div>
          </div>
        </div>
      )}
      
      {/* 手势移动指示器 */}
      {isHandDetected && (
        <div className="gesture-indicator">
          <span>从右向左挥手以跳转到任务管理页面</span>
        </div>
      )}
      
      {/* 左滑手势检测成功提示 */}
      {swipeDetected && (
        <div className="swipe-success-indicator">
          <span>✓ 左滑手势检测成功!</span>
        </div>
      )}
      
      {/* 手势轨迹可视化 */}
      {isHandDetected && recentPositionsRef.current.length > 0 && (
        <div className="gesture-trail">
          {recentPositionsRef.current.slice(-5).map((pos, index) => (
            <div
              key={index}
              className="trail-dot"
              style={{
                left: `${pos.x * 100}%`,
                top: `${pos.y * 100}%`,
                opacity: (index + 1) / 5
              }}
            />
          ))}
        </div>
      )}
      
      {/* 使用说明 */}
      <div className="instructions">
        <h3>操作说明</h3>
        <p>🖐️ 张开手掌：散开粒子</p>
        <p>✊ 握紧拳头：重置粒子</p>
        <p>👈 从右向左挥手：跳转到任务管理页面</p>
        <p>⌨️ 按空格键或左箭头键：跳转到任务管理页面</p>
        <p>🖱️ 点击"跳转"按钮：直接跳转</p>
        
        <div className="gesture-guide">
          <h4>左滑手势指南</h4>
          <div className="guide-step">
            <div className="step-number">1</div>
            <p>将手放在摄像头前，确保检测到手势</p>
          </div>
          <div className="guide-step">
            <div className="step-number">2</div>
            <p>从右向左快速挥手，动作要流畅</p>
          </div>
          <div className="guide-step">
            <div className="step-number">3</div>
            <p>看到绿色提示后，等待跳转完成</p>
          </div>
        </div>
      </div>
      
      {/* 导航状态指示器 */}
      {isNavigating && (
        <div className="navigation-indicator">
          <span>正在跳转...</span>
        </div>
      )}
      
      {/* 控制面板 */}
      <div className="control-panel">
        <button 
          className="control-btn fullscreen-btn"
          onClick={toggleFullscreen}
          title={isFullscreen ? "退出全屏" : "全屏"}
        >
          {isFullscreen ? '退出全屏' : '全屏'}
        </button>
        
        <button 
          className="control-btn reset-btn"
          onClick={resetParticles}
          title="重置粒子"
        >
          重置
        </button>
        
        <button 
          className="control-btn scatter-btn"
          onClick={scatterParticles}
          title="散开粒子"
        >
          散开
        </button>
        
        <button 
          className="control-btn navigate-btn"
          onClick={() => {
            if (onNavigate && !isNavigating) {
              console.log('手动触发导航');
              setIsNavigating(true);
              setTimeout(() => {
                onNavigate();
              }, 500);
            }
          }}
          title="跳转到任务管理页面"
        >
          跳转
        </button>
      </div>
      
      {/* 正能量文案显示 */}
      {showInspiration && (
        <div className="inspiration-text">
          {inspirationText}
        </div>
      )}
      
      {/* 使用说明 */}
      <div className="instructions">
        <h3>使用说明</h3>
        <p>1. 请允许浏览器访问摄像头</p>
        <p>2. 将手放在摄像头前</p>
        <p>3. 张开手掌使粒子散开</p>
        <p>4. 闭合手掌重置粒子</p>
        <p>5. 使用控制面板进行其他操作</p>
      </div>
    </div>
  );
};

export default ThreeParticleSystem;