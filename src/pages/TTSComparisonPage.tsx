import React, { useState } from 'react';
import { Card, Button, Input, Space, Divider, Statistic, Row, Col } from 'antd';
import { PlayCircleOutlined, BarChartOutlined } from '@ant-design/icons';
import { speakText } from '../services/deepseekService';
import './TTSComparisonPage.scss';

const { TextArea } = Input;

const TTSComparisonPage: React.FC = () => {
  // 状态管理
  const [text, setText] = useState<string>('嘿，coco～今天也要元气满满地完成任务哦！');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [performanceData, setPerformanceData] = useState<{
    minimax?: {
      responseTime: number;
      resourceUsage?: number;
      naturalnessScore?: number;
    }
  }>({});

  // 播放语音
  const handlePlay = async () => {
    if (!text.trim()) return;
    
    setIsPlaying(true);
    try {
      const startTime = Date.now();
      
      // 调用语音合成函数，仅使用MiniMax HTTP API
      await speakText(text, {
        pitch: 1.3,
        speed: 1.1
      });
      
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      // 更新性能数据
      setPerformanceData(prev => ({
        ...prev,
        minimax: {
          ...prev.minimax,
          responseTime
        }
      }));
    } catch (error) {
      console.error('播放语音失败:', error);
    } finally {
      setIsPlaying(false);
    }
  };

  // 获取引擎名称
  const getEngineName = () => {
    return 'MiniMax语音合成';
  };

  return (
    <div className="tts-comparison-page">
      <h1 className="page-title">语音合成对比测试</h1>
      
      <Card className="control-card">
        <div className="card-header">
          <h2 className="section-title">控制面板</h2>
        </div>
        
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {/* 文本输入 */}
          <div className="input-section">
            <label htmlFor="tts-text">输入要合成的文本：</label>
            <TextArea
              id="tts-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="请输入要合成的文本..."
              rows={4}
              style={{ width: '100%' }}
            />
          </div>
          
          {/* 控制按钮 */}
          <div className="button-section">
            <Space>
              <Button
                type="primary"
                icon={<PlayCircleOutlined />}
                onClick={handlePlay}
                loading={isPlaying}
              >
                播放语音（MiniMax）
              </Button>
            </Space>
          </div>
        </Space>
      </Card>
      
      <Divider />
      
      {/* 性能对比 */}
      <Card className="performance-card">
        <div className="card-header">
          <h2 className="section-title">
            <BarChartOutlined /> 性能对比
          </h2>
        </div>
        
        <Row gutter={[16, 16]}>
          <Col span={12}>
            <Card bordered={false} className="performance-subcard">
              <Statistic
                title={`${getEngineName()}响应时间`}
                value={performanceData['minimax']?.responseTime || 0}
                suffix="ms"
                styles={{ content: { color: '#1890ff' } }}
              />
            </Card>
          </Col>
        </Row>
        
        {/* 评估指标 */}
        <div className="evaluation-section">
          <h3 className="subsection-title">评估指标说明</h3>
          <ul className="evaluation-list">
            <li><strong>响应时间</strong>：从调用语音合成API到开始播放语音的时间</li>
            <li><strong>自然度</strong>：语音听起来是否自然流畅，是否接近人类说话</li>
            <li><strong>情感表达</strong>：是否能准确表达文本中的情感色彩</li>
            <li><strong>语调流畅度</strong>：语调变化是否自然，是否有生硬感</li>
            <li><strong>资源占用</strong>：语音合成过程中消耗的系统资源</li>
          </ul>
        </div>
      </Card>
      
      {/* 测试用例 */}
      <Card className="test-cases-card">
        <div className="card-header">
          <h2 className="section-title">测试用例</h2>
        </div>
        
        <div className="test-cases">
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            {[
              '嘿，coco～今天也要元气满满地完成任务哦！',
              '嗯！coco，加油！完成任务就能好好放松啦～',
              '哇哦！coco，今天的任务看起来很有趣呢！',
              '嘿！coco，专注当下，你最棒啦！',
              '嗯～coco，完成任务后奖励自己一下吧！'
            ].map((testText, index) => (
              <Button
                key={index}
                onClick={() => setText(testText)}
                block
              >
                测试用例 {index + 1}
              </Button>
            ))}
          </Space>
        </div>
      </Card>
      
      {/* 集成说明 */}
      <Card className="integration-card">
        <div className="card-header">
          <h2 className="section-title">集成说明</h2>
        </div>
        
        <div className="integration-content">
          <h3>技术实现细节</h3>
          <ul>
            <li>使用MiniMax WebSocket API进行实时语音合成</li>
            <li>支持动态切换语音合成引擎</li>
            <li>实现了降级机制，当MiniMax API不可用时自动切换到浏览器内置语音</li>
            <li>优化了语音参数，使合成语音更符合Judy Hopps的性格特点</li>
          </ul>
          
          <h3>性能优化建议</h3>
          <ul>
            <li>建议在网络条件良好的环境下使用MiniMax语音合成</li>
            <li>对于频繁调用的场景，可以考虑缓存合成结果</li>
            <li>可以根据设备性能动态调整语音合成引擎</li>
            <li>建议对长文本进行分段合成，提高响应速度</li>
          </ul>
          
          <h3>使用示例</h3>
          <pre className="code-example">
{`import { speakText } from '../services/deepseekService';

// 使用MiniMax语音合成
avoid async function() {
  await speakText('你好，世界！', {
    engine: 'minimax',
    pitch: 1.3,
    speed: 1.1
  });
}`}
          </pre>
        </div>
      </Card>
    </div>
  );
};

export default TTSComparisonPage;