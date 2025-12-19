import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import './PositiveQuoteParticleSystem.scss';

interface ParticleSystemProps {
  quotes?: string[];
  particleCount?: number;
  onNavigate?: () => void;
}

interface Particle {
  position: THREE.Vector3;
  targetPosition: THREE.Vector3;
  originalPosition: THREE.Vector3;
  velocity: THREE.Vector3;
  color: THREE.Color;
  size: number;
}

const PositiveQuoteParticleSystem: React.FC<ParticleSystemProps> = ({
  quotes = [
    "每一步都是进步，继续加油！",
    "你比昨天更强大了！",
    "坚持就是胜利！",
    "相信自己，你是最棒的！",
    "今天的努力是明天的收获！"
  ],
  particleCount = 2000, // 默认减少粒子数量以提高性能
  onNavigate
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | undefined>(undefined);
  const rendererRef = useRef<THREE.WebGLRenderer | undefined>(undefined);
  const cameraRef = useRef<THREE.PerspectiveCamera | undefined>(undefined);
  const particlesRef = useRef<THREE.Points | undefined>(undefined);
  const particleGeometryRef = useRef<THREE.BufferGeometry | undefined>(undefined);
  const canvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const animationFrameRef = useRef<number | undefined>(undefined);
  
  // 初始化WebGL支持检测和设备性能检测
  const isWebGLSupported = React.useMemo(() => {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return !!gl;
  }, []);
  
  const devicePerformance = React.useMemo<'high' | 'medium' | 'low'>(() => {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const hasHighDPI = window.devicePixelRatio > 1.5;
    return (isMobile || hasHighDPI) ? 'medium' : 'high';
  }, []);
  
  // 状态变量
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState<number>(0);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [currentQuote, setCurrentQuote] = useState<string>(quotes[0]);
  const [particleStyle, setParticleStyle] = useState<'default' | 'sparkle' | 'glow' | 'rainbow'>('default');
  const [animationMode, setAnimationMode] = useState<'flow' | 'burst' | 'rotate' | 'wave'>('flow');
  const [isLoading, setIsLoading] = useState<boolean>(isWebGLSupported); // 如果不支持WebGL，直接不显示加载状态
  const [showControls, setShowControls] = useState<boolean>(true); // 确保控制面板默认显示
  
  // 粒子数据
  const particlesRefData = useRef<Particle[]>([]);
  
  // 根据设备性能动态调整粒子数量
  const getOptimalParticleCount = useCallback(() => {
    switch (devicePerformance) {
      case 'low':
        return Math.min(particleCount, 500);
      case 'medium':
        return Math.min(particleCount, 1500);
      case 'high':
      default:
        return Math.min(particleCount, 3000);
    }
  }, [particleCount, devicePerformance]);
  
  // 将文本转换为粒子位置
  const textToParticlePositions = useCallback((text: string, width: number = 512, height: number = 256): THREE.Vector3[] => {
    const canvas = canvasRef.current;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return [];
    
    // 清空画布
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);
    
    // 绘制文本
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 处理多行文本
    const lines = text.split('\n');
    const lineHeight = 60;
    const totalHeight = lines.length * lineHeight;
    const startY = height / 2 - totalHeight / 2;
    
    lines.forEach((line, index) => {
      const y = startY + index * lineHeight + lineHeight / 2;
      ctx.fillText(line, width / 2, y);
    });
    
    // 获取像素数据
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const positions: THREE.Vector3[] = [];
    
    // 采样像素点作为粒子位置
    const samplingRate = 8;
    for (let y = 0; y < height; y += samplingRate) {
      for (let x = 0; x < width; x += samplingRate) {
        const index = (y * width + x) * 4;
        const alpha = data[index + 3];
        
        // 如果像素是白色（透明度大于阈值），添加粒子位置
        if (alpha > 128) {
          // 转换为3D空间坐标
          const posX = (x / width - 0.5) * 10;
          const posY = -(y / height - 0.5) * 5;
          const posZ = 0;
          positions.push(new THREE.Vector3(posX, posY, posZ));
        }
      }
    }
    
    return positions;
  }, []);
  
  // 创建粒子系统
  const createParticleSystem = useCallback(() => {
    if (!sceneRef.current || !isWebGLSupported) return;
    
    // 生成文本粒子位置
    const textPositions = textToParticlePositions(currentQuote);
    const optimalParticleCount = getOptimalParticleCount();
    const actualParticleCount = Math.min(optimalParticleCount, textPositions.length * 2);
    
    // 创建粒子数据
    const particles: Particle[] = [];
    const positions = new Float32Array(actualParticleCount * 3);
    const colors = new Float32Array(actualParticleCount * 3);
    const sizes = new Float32Array(actualParticleCount);
    
    // 基础颜色
    const baseColors = [
      new THREE.Color(0x4CAF50), // 绿色
      new THREE.Color(0x2196F3), // 蓝色
      new THREE.Color(0xFFC107), // 黄色
      new THREE.Color(0xFF5722), // 橙色
      new THREE.Color(0x9C27B0)  // 紫色
    ];
    
    for (let i = 0; i < actualParticleCount; i++) {
      // 随机选择文本位置或围绕文本生成粒子
      const isTextParticle = i < textPositions.length;
      let posX, posY, posZ;
      
      if (isTextParticle) {
        // 文本粒子
        const textPos = textPositions[i];
        posX = textPos.x;
        posY = textPos.y;
        posZ = textPos.z;
      } else {
        // 背景粒子
        const textPos = textPositions[Math.floor(Math.random() * textPositions.length)];
        posX = textPos.x + (Math.random() - 0.5) * 2;
        posY = textPos.y + (Math.random() - 0.5) * 2;
        posZ = textPos.z + (Math.random() - 0.5) * 2;
      }
      
      const position = new THREE.Vector3(posX, posY, posZ);
      const targetPosition = position.clone();
      const originalPosition = position.clone();
      
      // 随机速度
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      );
      
      // 随机颜色
      const color = baseColors[Math.floor(Math.random() * baseColors.length)].clone();
      
      // 根据设备性能调整粒子大小范围
      const sizeRange = devicePerformance === 'low' ? [0.5, 1.5] : [1, 2.5];
      const size = Math.random() * (sizeRange[1] - sizeRange[0]) + sizeRange[0];
      
      particles.push({
        position,
        targetPosition,
        originalPosition,
        velocity,
        color,
        size
      });
      
      // 更新数组
      positions[i * 3] = posX;
      positions[i * 3 + 1] = posY;
      positions[i * 3 + 2] = posZ;
      
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
      
      sizes[i] = size;
    }
    
    // 创建几何和材质
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    
    // 根据设备性能调整材质参数
    const material = new THREE.PointsMaterial({
      size: devicePerformance === 'low' ? 0.05 : 0.1,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: devicePerformance === 'low' ? 0.6 : 0.8,
      sizeAttenuation: devicePerformance !== 'low',
      depthWrite: false // 关闭深度写入以提高性能
    });
    
    // 创建粒子系统
    const points = new THREE.Points(geometry, material);
    
    // 移除旧粒子系统并释放资源
    if (particlesRef.current) {
      sceneRef.current.remove(particlesRef.current);
      particlesRef.current.geometry.dispose();
      (particlesRef.current.material as THREE.Material).dispose();
    }
    
    // 添加新粒子系统
    sceneRef.current.add(points);
    
    // 更新引用
    particlesRef.current = points;
    particleGeometryRef.current = geometry;
    particlesRefData.current = particles;
  }, [currentQuote, textToParticlePositions, getOptimalParticleCount, devicePerformance, isWebGLSupported]);
  
  // 初始化Three.js场景
  const initThreeScene = useCallback(() => {
    if (!mountRef.current || !isWebGLSupported) return;
    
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
    camera.position.z = 15;
    cameraRef.current = camera;
    
    // 创建渲染器，根据设备性能调整抗锯齿
    const renderer = new THREE.WebGLRenderer({ 
      antialias: devicePerformance !== 'low',
      powerPreference: 'high-performance' // 优先使用高性能GPU
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比以提高性能
    mountRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    // 添加环境光
    const ambientLight = new THREE.AmbientLight(0x404040, 1);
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
  }, [isWebGLSupported, devicePerformance]);
  
  // 粒子动画逻辑
  const animateParticles = useCallback(() => {
    if (!particlesRef.current || !particleGeometryRef.current) return;
    
    const positions = particleGeometryRef.current.attributes.position.array as Float32Array;
    const colors = particleGeometryRef.current.attributes.color.array as Float32Array;
    
    // 获取当前时间
    const time = Date.now() * 0.001;
    
    // 只更新部分粒子以提高性能（根据设备性能调整）
    const updateStep = devicePerformance === 'low' ? 2 : 1;
    
    for (let index = 0; index < particlesRefData.current.length; index += updateStep) {
      const particle = particlesRefData.current[index];
      const i3 = index * 3;
      
      // 动画模式
      switch (animationMode) {
        case 'flow': {
          // 流动效果：粒子缓慢围绕目标位置流动
          particle.position.x = particle.targetPosition.x + Math.sin(time + index * 0.1) * 0.2;
          particle.position.y = particle.targetPosition.y + Math.cos(time + index * 0.1) * 0.2;
          particle.position.z = particle.targetPosition.z + Math.sin(time * 0.5 + index * 0.1) * 0.3;
          break;
        }
        case 'burst': {
          // 爆发效果：粒子从中心向外扩散
          const burstTime = time * 2;
          const burstRadius = Math.sin(burstTime + index * 0.05) * 0.5 + 1;
          particle.position.x = particle.originalPosition.x * burstRadius;
          particle.position.y = particle.originalPosition.y * burstRadius;
          particle.position.z = particle.originalPosition.z * burstRadius;
          break;
        }
        case 'rotate': {
          // 旋转效果：粒子围绕中心旋转
          const rotateTime = time * 0.5;
          const distance = particle.originalPosition.distanceTo(new THREE.Vector3());
          const angle = Math.atan2(particle.originalPosition.y, particle.originalPosition.x) + rotateTime;
          particle.position.x = Math.cos(angle) * distance;
          particle.position.y = Math.sin(angle) * distance;
          particle.position.z = particle.originalPosition.z + Math.sin(rotateTime + index * 0.1) * 0.3;
          break;
        }
        case 'wave': {
          // 波浪效果：粒子上下波动
          const waveTime = time * 2;
          particle.position.x = particle.targetPosition.x;
          particle.position.y = particle.targetPosition.y + Math.sin(waveTime + particle.originalPosition.x * 2) * 0.5;
          particle.position.z = particle.targetPosition.z;
          break;
        }
      }
      
      // 颜色动态变化
      switch (particleStyle) {
        case 'sparkle': {
          // 闪烁效果
          const sparkleIntensity = 0.5 + Math.sin(time * 10 + index) * 0.5;
          particle.color.lerp(new THREE.Color(1, 1, 1), sparkleIntensity * 0.3);
          break;
        }
        case 'glow': {
          // 发光效果
          const glowColor = new THREE.Color(
            0.5 + Math.sin(time + index * 0.1) * 0.5,
            0.5 + Math.sin(time * 1.2 + index * 0.1) * 0.5,
            0.5 + Math.sin(time * 1.5 + index * 0.1) * 0.5
          );
          particle.color.lerp(glowColor, 0.1);
          break;
        }
        case 'rainbow': {
          // 彩虹渐变
          const rainbowHue = (time * 0.2 + index * 0.01) % 1;
          particle.color.setHSL(rainbowHue, 1, 0.5);
          break;
        }
      }
      
      // 更新位置
      positions[i3] = particle.position.x;
      positions[i3 + 1] = particle.position.y;
      positions[i3 + 2] = particle.position.z;
      
      // 更新颜色
      colors[i3] = particle.color.r;
      colors[i3 + 1] = particle.color.g;
      colors[i3 + 2] = particle.color.b;
    }
    
    // 标记属性需要更新
    particleGeometryRef.current.attributes.position.needsUpdate = true;
    particleGeometryRef.current.attributes.color.needsUpdate = true;
  }, [animationMode, particleStyle, devicePerformance]);
  
  // 切换到下一条文案
  const nextQuote = useCallback(() => {
    if (isTransitioning) return;
    
    setIsTransitioning(true);
    
    // 计算下一条文案索引
    const nextIndex = (currentQuoteIndex + 1) % quotes.length;
    
    // 延迟切换，让过渡动画更流畅
    setTimeout(() => {
      setCurrentQuoteIndex(nextIndex);
      setCurrentQuote(quotes[nextIndex]);
      setIsTransitioning(false);
    }, 1000);
  }, [currentQuoteIndex, quotes, isTransitioning]);
  
  // 切换粒子样式
  const toggleParticleStyle = useCallback(() => {
    const styles: Array<'default' | 'sparkle' | 'glow' | 'rainbow'> = ['default', 'sparkle', 'glow', 'rainbow'];
    const currentIndex = styles.indexOf(particleStyle);
    const nextIndex = (currentIndex + 1) % styles.length;
    setParticleStyle(styles[nextIndex]);
  }, [particleStyle]);
  
  // 切换动画模式
  const toggleAnimationMode = useCallback(() => {
    const modes: Array<'flow' | 'burst' | 'rotate' | 'wave'> = ['flow', 'burst', 'rotate', 'wave'];
    const currentIndex = modes.indexOf(animationMode);
    const nextIndex = (currentIndex + 1) % modes.length;
    setAnimationMode(modes[nextIndex]);
  }, [animationMode]);
  
  // 动画循环 - 优化版本，支持性能监控
  const animate = useCallback(() => {
    if (!sceneRef.current || !rendererRef.current || !cameraRef.current) return;
    
    // 旋转场景 - 根据设备性能调整旋转速度
    if (particlesRef.current) {
      const rotationSpeed = devicePerformance === 'low' ? 0.001 : 0.002;
      particlesRef.current.rotation.y += rotationSpeed;
      if (devicePerformance !== 'low') {
        particlesRef.current.rotation.x += rotationSpeed * 0.5;
      }
    }
    
    // 更新粒子动画
    animateParticles();
    
    // 渲染场景
    rendererRef.current.render(sceneRef.current, cameraRef.current);
  }, [animateParticles, devicePerformance]);
  
  // 初始化Three.js场景
  useEffect(() => {
    if (!isWebGLSupported) {
      return;
    }
    
    const cleanupThree = initThreeScene();
    
    // 使用requestAnimationFrame来延迟执行，避免阻塞渲染
    const timeoutId = setTimeout(() => {
      createParticleSystem();
      setIsLoading(false); // 初始化完成后设置为false
    }, 500);
    
    return () => {
      clearTimeout(timeoutId);
      if (cleanupThree) cleanupThree();
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [initThreeScene, createParticleSystem, isWebGLSupported]);
  
  // 当文案变化时，重新创建粒子系统
  useEffect(() => {
    if (!isLoading && isWebGLSupported) {
      createParticleSystem();
    }
  }, [currentQuote, createParticleSystem, isLoading, isWebGLSupported]);
  
  // 当设备性能变化时，重新创建粒子系统
  useEffect(() => {
    if (!isLoading && isWebGLSupported) {
      createParticleSystem();
    }
  }, [devicePerformance, createParticleSystem, isLoading, isWebGLSupported]);
  
  // 启动动画循环 - 使用requestAnimationFrame优化
  useEffect(() => {
    const runAnimation = () => {
      animate();
      animationFrameRef.current = requestAnimationFrame(runAnimation);
    };
    
    if (isWebGLSupported) {
      runAnimation();
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate, isWebGLSupported]);
  
  // 自动切换文案
  useEffect(() => {
    const interval = setInterval(nextQuote, 8000);
    return () => clearInterval(interval);
  }, [nextQuote]);
  
  return (
    <div className="positive-quote-particle-container">
      {/* WebGL不支持提示 */}
      {!isWebGLSupported && (
        <div className="loading-overlay">
          <div className="webgl-not-supported">
            <h2>您的浏览器不支持WebGL</h2>
            <p>请尝试使用最新版本的Chrome、Firefox或Safari浏览器来体验3D粒子效果。</p>
            {onNavigate && (
              <button 
                className="control-btn navigate-btn"
                onClick={onNavigate}
                style={{ marginTop: '20px' }}
              >
                直接进入任务管理
              </button>
            )}
          </div>
        </div>
      )}
      
      {/* 加载状态 */}
      {isLoading && isWebGLSupported && (
        <div className="loading-overlay">
          <div className="loading-spinner"></div>
          <p>正在初始化正能量文案粒子系统...</p>
        </div>
      )}
      
      {/* Three.js挂载点 */}
      <div ref={mountRef} className="three-mount"></div>
      
      {/* 控制面板 */}
      {showControls && isWebGLSupported && (
        <div className="control-panel">
          <div className="control-section">
            <h3>正能量文案库</h3>
            <div className="current-quote">
              "{currentQuote}"
            </div>
            <div className="quote-controls">
              <button 
                className="control-btn"
                onClick={nextQuote}
                disabled={isTransitioning}
              >
                下一条
              </button>
            </div>
          </div>
          
          <div className="control-section">
            <h4>粒子样式</h4>
            <div className="style-info">
              当前样式: <span className="style-name">{particleStyle}</span>
            </div>
            <button 
              className="control-btn"
              onClick={toggleParticleStyle}
            >
              切换样式
            </button>
          </div>
          
          <div className="control-section">
            <h4>动画模式</h4>
            <div className="mode-info">
              当前模式: <span className="mode-name">{animationMode}</span>
            </div>
            <button 
              className="control-btn"
              onClick={toggleAnimationMode}
            >
              切换模式
            </button>
          </div>
          
          <div className="control-section">
            <h4>设备性能</h4>
            <div className="style-info">
              当前性能: <span className="style-name">{devicePerformance}</span>
            </div>
          </div>
          
          {onNavigate && (
            <div className="control-section">
              <button 
                className="control-btn navigate-btn"
                onClick={onNavigate}
              >
                进入任务管理
              </button>
            </div>
          )}
          
          <button 
            className="toggle-controls-btn"
            onClick={() => setShowControls(false)}
          >
            收起控制
          </button>
        </div>
      )}
      
      {/* 显示控制面板按钮 */}
      {!showControls && isWebGLSupported && (
        <button 
          className="show-controls-btn"
          onClick={() => setShowControls(true)}
        >
          显示控制
        </button>
      )}
      
      {/* 性能指示器 */}
      {!showControls && isWebGLSupported && (
        <>
          <div className="particle-style-indicator">
            粒子样式: {particleStyle}
          </div>
          <div className="animation-mode-indicator">
            动画模式: {animationMode}
          </div>
        </>
      )}
      
      {/* 粒子效果叠加层 */}
      {isWebGLSupported && (
        <div className="particle-effect-overlay"></div>
      )}
    </div>
  );
};

export default PositiveQuoteParticleSystem;