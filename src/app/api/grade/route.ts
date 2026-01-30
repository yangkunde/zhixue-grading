import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const { answerCard, gradingCriteria, model = 'doubao-seed-1-6-vision-250815' } = await request.json();

    if (!answerCard || !gradingCriteria) {
      return NextResponse.json(
        { error: '缺少必要参数：answerCard 和 gradingCriteria' },
        { status: 400 }
      );
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config);

    // 构造系统提示词，让模型理解评分任务
    const systemPrompt = `你是一个专业的阅卷助手。请仔细分析学生的答题卡，并根据提供的评分标准进行评分。

评分规则：
1. 仔细阅读评分标准图片，理解每个题目/步骤的分数分配
2. 识别学生答题卡中的答案，包括填空、选择、简答题等
3. 按照评分标准，对每个题目进行评分
4. 空白未作答的题目得0分
5. 返回评分结果时，必须严格按照JSON格式

返回格式（必须是严格的JSON，不要包含其他文字）：
{
  "totalScore": 总分数字,
  "questions": [
    {
      "number": 题号（如"1"、"2"等），
      "score": 该题得分数字,
      "maxScore": 该题满分,
      "position": {"x": 题目在图片中的中心x坐标（0-1之间）, "y": y坐标（0-1之间）}
    }
  ],
  "summary": "简要评语（1-2句话）"
}

重要：
- 坐标值是相对于图片的百分比位置，0是左/上，1是右/下
- 确保评分准确、公平
- 对于部分正确的答案，按照评分标准给相应的分数
- 空白或未作答得0分`;

    const messages: any[] = [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: '这是评分标准图片，请仔细阅读并理解每个题目的评分要求：',
          },
          {
            type: 'image_url',
            image_url: {
              url: gradingCriteria,
              detail: 'high',
            },
          },
          {
            type: 'text',
            text: '\n\n这是学生的答题卡，请根据上述评分标准进行评分：',
          },
          {
            type: 'image_url',
            image_url: {
              url: answerCard,
              detail: 'high',
            },
          },
        ],
      },
    ];

    // 调用大模型进行阅卷
    const response = await client.invoke(
      messages,
      {
        model,
        temperature: 0.3, // 降低温度以获得更准确的评分
      },
      undefined,
      customHeaders
    );

    // 尝试提取JSON结果
    let result;
    const content = response.content.trim();

    // 尝试找到JSON部分
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        result = JSON.parse(jsonMatch[0]);
      } catch (e) {
        // 如果JSON解析失败，返回原始内容
        result = { rawResponse: content };
      }
    } else {
      result = { rawResponse: content };
    }

    return NextResponse.json({
      success: true,
      result,
      rawContent: content,
    });
  } catch (error: any) {
    console.error('评分错误:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || '评分失败',
      },
      { status: 500 }
    );
  }
}

// 支持的模型列表
export async function GET() {
  return NextResponse.json({
    models: [
      {
        id: 'doubao-seed-1-6-vision-250815',
        name: '豆包视觉模型',
        description: '支持图像理解和分析',
      },
      {
        id: 'doubao-seed-1-8-251228',
        name: '豆包多模态模型',
        description: '多模态Agent优化模型',
      },
      {
        id: 'deepseek-v3-2-251201',
        name: 'DeepSeek V3.2',
        description: '高级推理模型',
      },
    ],
  });
}
