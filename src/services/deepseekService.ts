import type { Task } from '../types';

// DeepSeek API配置
const DEEPSEEK_API_KEY = 'your-deepseek-api-key'; // 实际使用时应从环境变量获取
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// 分析报告结构
interface DeepSeekAnalysisResult {
  summary: string;
  completionRate: number;
  averageCompletionTime: number;
  mostProductiveDay: string;
  taskDistribution: {
    status: {
      todo: number;
      inProgress: number;
      completed: number;
      overdue: number;
    };
    priority: {
      low: number;
      medium: number;
      high: number;
    };
    tags: Record<string, number>;
  };
  recommendations: string[];
  insights: string[];
}

// 构建DeepSeek API请求体
const buildRequestPrompt = (tasks: Task[], timeRange: { start: Date; end: Date }, dataType: string) => {
  // 任务数据预处理
  const formattedTasks = tasks.map(task => ({
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate.toISOString(),
    tags: task.tags,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString()
  }));

  // 系统提示词
  const systemPrompt = `你是一位专业的任务管理分析师，请根据提供的任务数据进行全面分析。
  分析内容应包括：
  1. 总体完成率和效率分析
  2. 任务分布情况（按状态、优先级、标签）
  3. 最高效工作日分析
  4. 平均完成时间分析
  5. 实用的任务管理建议
  6. 关键洞察
  
  请确保分析结果结构化，便于后续处理和可视化。`;

  // 用户提示词
  const userPrompt = `请分析以下任务数据：
  时间范围：${timeRange.start.toISOString()} 至 ${timeRange.end.toISOString()}
  数据类型：${dataType}
  任务数量：${tasks.length}
  任务详情：${JSON.stringify(formattedTasks, null, 2)}
  
  请返回JSON格式的分析结果，包含以下字段：
  - summary: 分析摘要
  - completionRate: 完成率（百分比）
  - averageCompletionTime: 平均完成时间（小时）
  - mostProductiveDay: 最高效工作日
  - taskDistribution: 任务分布
    - status: 按状态分布
    - priority: 按优先级分布
    - tags: 按标签分布
  - recommendations: 建议列表
  - insights: 洞察列表`;

  return {
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    max_tokens: 2000,
    temperature: 0.7,
    response_format: { type: 'json_object' }
  };
};

// 解析DeepSeek API响应
const parseDeepSeekResponse = (response: any): DeepSeekAnalysisResult => {
  try {
    const result = JSON.parse(response.choices[0].message.content);
    return {
      summary: result.summary || '',
      completionRate: result.completionRate || 0,
      averageCompletionTime: result.averageCompletionTime || 0,
      mostProductiveDay: result.mostProductiveDay || '',
      taskDistribution: {
        status: {
          todo: result.taskDistribution?.status?.todo || 0,
          inProgress: result.taskDistribution?.status?.inProgress || 0,
          completed: result.taskDistribution?.status?.completed || 0,
          overdue: result.taskDistribution?.status?.overdue || 0
        },
        priority: {
          low: result.taskDistribution?.priority?.low || 0,
          medium: result.taskDistribution?.priority?.medium || 0,
          high: result.taskDistribution?.priority?.high || 0
        },
        tags: result.taskDistribution?.tags || {}
      },
      recommendations: result.recommendations || [],
      insights: result.insights || []
    };
  } catch (error) {
    console.error('解析DeepSeek响应失败:', error);
    // 返回默认值
    return {
      summary: '分析结果解析失败',
      completionRate: 0,
      averageCompletionTime: 0,
      mostProductiveDay: '',
      taskDistribution: {
        status: { todo: 0, inProgress: 0, completed: 0, overdue: 0 },
        priority: { low: 0, medium: 0, high: 0 },
        tags: {}
      },
      recommendations: [],
      insights: []
    };
  }
};

// 调用DeepSeek API进行任务分析
export const analyzeTasksWithDeepSeek = async (
  tasks: Task[],
  timeRange: { start: Date; end: Date },
  dataType: string
): Promise<DeepSeekAnalysisResult> => {
  try {
    const requestBody = buildRequestPrompt(tasks, timeRange, dataType);
    
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API请求失败: ${response.statusText}`);
    }

    const responseData = await response.json();
    return parseDeepSeekResponse(responseData);
  } catch (error) {
    console.error('调用DeepSeek API失败:', error);
    // 模拟返回示例数据
    return {
      summary: '这是一个模拟的任务分析报告',
      completionRate: 85,
      averageCompletionTime: 6.5,
      mostProductiveDay: '周三',
      taskDistribution: {
        status: { todo: 3, inProgress: 2, completed: 7, overdue: 1 },
        priority: { low: 4, medium: 5, high: 4 },
        tags: { '工作': 6, '个人': 5, '学习': 2, '健身': 1 }
      },
      recommendations: [
        '建议提高高优先级任务的完成效率',
        '可以考虑在周三安排更多重要任务',
        '建议减少任务数量，提高任务质量'
      ],
      insights: [
        '高优先级任务的完成率较低',
        '周三的工作效率最高',
        '工作相关任务占比最大'
      ]
    };
  }
};

// 将文本转换为Judy Hopps风格
export const convertToJudyStyle = async (originalText: string): Promise<string> => {
  try {
    const requestBody = {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是《疯狂动物城》中的主角Judy Hopps，现在需要将给定的元气搭档互动内容转换为你的说话风格。你的音色语气具有以下核心特征：
          - 充满活力与热情，语调上扬，自带积极buff
          - 偶尔会有点小激动，喜欢用短促有力的短句表达决心
          - 说话时会穿插"嗯""嘿""哇哦"等语气词，自然不刻意
          - 面对挑战时会带点倔强的坚定，成功时会有雀跃感
          - 用词简单直接，像邻家女孩一样亲切，偶尔会蹦出一两句励志小口号
          
          转换时请严格遵循以下要求：
          1. 完整保留原始文本的核心信息，不得遗漏关键内容
          2. 调整语句节奏和用词习惯，贴合Judy的口语化表达
          3. 适当加入符合Judy性格的语气词或感叹词，但不可过度堆砌
          4. 确保转换后的文本读起来像Judy本人在说话，而非生硬模仿
          5. 保持文本的流畅性和自然度，避免出现违和感
          
          请直接输出转换后的文本，不要包含任何其他内容。`
        },
        {
          role: 'user',
          content: originalText
        }
      ],
      max_tokens: 100,
      temperature: 0.8
    };
    
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API请求失败: ${response.statusText}`);
    }

    const responseData = await response.json();
    return responseData.choices[0].message.content.trim();
  } catch (error) {
    console.error('调用DeepSeek API进行Judy风格转换失败:', error);
    // 模拟转换，添加Judy风格的语气词
    const judyStyleTexts = [
      `${originalText.replace('coco', '嘿，coco')}～今天也要元气满满地完成任务哦！`,
      `嗯！${originalText.replace('coco', 'coco')}，加油！完成任务就能好好放松啦～`,
      `哇哦！${originalText.replace('coco', 'coco')}，今天的任务看起来很有趣呢！`,
      `嘿！${originalText.replace('coco', 'coco')}，专注当下，你最棒啦！`
    ];
    return judyStyleTexts[Math.floor(Math.random() * judyStyleTexts.length)];
  }
};

// 生成元气搭档互动内容
export const generateInteractionContent = async (userName: string = 'coco'): Promise<string> => {
  try {
    const requestBody = {
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `你是《疯狂动物城》中的主角Judy Hopps，现在需要为用户生成元气搭档互动内容。你的说话风格具有以下核心特征：
          - 充满活力与热情，语调上扬，自带积极buff
          - 偶尔会有点小激动，喜欢用短促有力的短句表达决心
          - 说话时会穿插"嗯""嘿""哇哦"等语气词，自然不刻意
          - 面对挑战时会带点倔强的坚定，成功时会有雀跃感
          - 用词简单直接，像邻家女孩一样亲切，偶尔会蹦出一两句励志小口号
          
          请生成一句适合元气搭档的互动内容，称呼用户为${userName}，内容要积极向上，鼓励用户完成任务。
          请直接输出互动内容，不要包含任何其他内容。`
        },
        {
          role: 'user',
          content: '请生成一句元气搭档互动内容'
        }
      ],
      max_tokens: 50,
      temperature: 0.9
    };
    
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`DeepSeek API请求失败: ${response.statusText}`);
    }

    const responseData = await response.json();
    return responseData.choices[0].message.content.trim();
  } catch (error) {
    console.error('调用DeepSeek API生成互动内容失败:', error);
    // 模拟返回Judy风格的互动内容
    const mockContents = [
      `嘿，${userName}～今天也要元气满满地完成任务哦！`,
      `嗯！${userName}，加油！完成任务就能好好放松啦～`,
      `哇哦！${userName}，今天的任务看起来很有趣呢！`,
      `嘿！${userName}，专注当下，你最棒啦！`,
      `嗯～${userName}，完成任务后奖励自己一下吧！`,
      `哇哦！${userName}，保持节奏，稳步前进！`,
      `嘿！${userName}，每完成一个任务就离目标更近一步！`,
      `嗯！${userName}，相信自己，你一定能行！`,
      `哇哦！${userName}，今天的你超级有干劲呢！`,
      `嘿！${userName}，任务再多也难不倒你！`
    ];
    return mockContents[Math.floor(Math.random() * mockContents.length)];
  }
};

// 语音合成配置接口
interface TTSConfig {
  voice?: string;
  speed?: number;
  pitch?: number;
  volume?: number;
}

// 语音合成功能 - 将文本转换为语音播放
export const speakText = async (text: string, config: TTSConfig = {}): Promise<void> => {
  const {
    voice = 'female-1',
    speed = 1.0,
    pitch = 1.2,
    volume = 1.0
  } = config;

  try {
    // 使用MiniMax语音合成（仅使用HTTP API）
    console.log('使用MiniMax语音合成...');
    
    // 动态导入MiniMax服务，避免循环依赖
    const { 
      synthesizeSpeechWithMinimax, 
      playMinimaxSpeech 
    } = await import('./minimaxService');
    
    // 使用HTTP API进行语音合成
    const audioUrl = await synthesizeSpeechWithMinimax(text, {
      voice, // 选择女性声音，更符合Judy的形象
      speed,
      pitch,
      volume
    });
    
    // 播放合成的语音
    await playMinimaxSpeech(audioUrl);
  } catch (error) {
    console.error('语音合成失败:', error);
    
    // 如果MiniMax API调用失败，降级到浏览器内置Web Speech API
    if ('speechSynthesis' in window) {
      console.log('MiniMax API调用失败，降级到浏览器内置语音合成...');
      const synthesis = window.speechSynthesis;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.rate = speed;
      utterance.pitch = pitch;
      utterance.volume = volume;
      
      // 尝试选择合适的语音
      const voices = synthesis.getVoices();
      const chineseVoice = voices.find(voice => 
        voice.lang.includes('zh-CN') && voice.name.includes('Female')
      );
      
      if (chineseVoice) {
        utterance.voice = chineseVoice;
      }
      
      synthesis.speak(utterance);
    }
  }
};

// 导出类型
export type { DeepSeekAnalysisResult };