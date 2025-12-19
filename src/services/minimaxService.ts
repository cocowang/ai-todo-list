// MiniMax API配置
const MINIMAX_API_KEY = 'your-minimax-api-key'; // 实际使用时应从环境变量获取
const MINIMAX_API_URL = 'https://api.minimax.io/v1/text_to_speech';

// 语音合成配置接口
interface MinimaxTTSConfig {
  model?: string;
  voice?: string;
  speed?: number;
  pitch?: number;
  volume?: number;
}

// 语音合成请求参数
interface MinimaxTTSRequest {
  text: string;
  config?: MinimaxTTSConfig;
}

// 语音合成响应
interface MinimaxTTSResponse {
  audio_url: string;
  request_id: string;
  task_id: string;
}

/**
 * 使用MiniMax API进行语音合成
 * @param text 要合成的文本
 * @param config 语音合成配置
 * @returns 语音文件URL
 */
export const synthesizeSpeechWithMinimax = async (
  text: string,
  config: MinimaxTTSConfig = {}
): Promise<string> => {
  try {
    const defaultConfig: MinimaxTTSConfig = {
      model: 'minimax-tts-v1',
      voice: 'female-1',
      speed: 1.0,
      pitch: 1.0,
      volume: 1.0,
      ...config
    };

    const requestBody: MinimaxTTSRequest = {
      text,
      config: defaultConfig
    };

    const response = await fetch(MINIMAX_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MINIMAX_API_KEY}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`MiniMax API请求失败: ${response.statusText}`);
    }

    const responseData: MinimaxTTSResponse = await response.json();
    return responseData.audio_url;
  } catch (error) {
    console.error('调用MiniMax API进行语音合成失败:', error);
    throw error;
  }
};

/**
 * 播放MiniMax合成的语音
 * @param audioUrl 语音文件URL
 */
export const playMinimaxSpeech = async (audioUrl: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    try {
      const audio = new Audio(audioUrl);
      audio.onended = () => resolve();
      audio.onerror = (error) => reject(new Error(`播放语音失败: ${error}`));
      audio.play();
    } catch (error) {
      reject(new Error(`创建音频对象失败: ${error}`));
    }
  });
};

// 导出类型
export type { MinimaxTTSConfig };