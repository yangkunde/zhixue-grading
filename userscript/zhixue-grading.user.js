// ==UserScript==
// @name         洋洋得意智障阅卷
// @namespace    http://tampermonkey.net/
// @version      1.0.0
// @description  智学网自动阅卷助手，支持图像识别和智能评分
// @author       洋洋
// @match        https://www.zhixue.com/*
// @match        https://zhixue.com/*
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      localhost:5000
// @connect      127.0.0.1:5000
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    // ==================== 配置区域 ====================
    const CONFIG = {
        apiBaseUrl: 'http://localhost:5000/api',
        defaultModel: 'doubao-seed-1-6-vision-250815',
        selectionBoxColor: '#2196F3',
        scoreColor: '#9C27B0',
    };

    // ==================== 状态管理 ====================
    const state = {
        isExpanded: false,
        currentStep: 1, // 1: 选择答题卡, 2: 上传评分标准, 3: 阅卷中/完成
        selectedArea: null, // {x, y, width, height}
        selectionBox: null,
        gradingCriteriaImage: null,
        apiBaseUrl: CONFIG.apiBaseUrl,
        selectedModel: CONFIG.defaultModel,
    };

    // ==================== 创建主按钮 ====================
    function createMainButton() {
        const button = document.createElement('div');
        button.id = 'zhixue-grading-button';
        button.innerHTML = '洋洋得意智障阅卷';
        button.style.cssText = `
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            cursor: pointer;
            font-size: 14px;
            font-weight: bold;
            box-shadow: 0 4px 12px rgba(33, 150, 243, 0.4);
            z-index: 2147483647;
            user-select: none;
            transition: all 0.3s ease;
            border: 2px solid #64B5F6;
        `;

        button.addEventListener('mouseenter', () => {
            button.style.transform = 'translateY(-2px)';
            button.style.boxShadow = '0 6px 16px rgba(33, 150, 243, 0.5)';
        });

        button.addEventListener('mouseleave', () => {
            button.style.transform = 'translateY(0)';
            button.style.boxShadow = '0 4px 12px rgba(33, 150, 243, 0.4)';
        });

        button.addEventListener('click', togglePanel);
        document.body.appendChild(button);

        return button;
    }

    // ==================== 创建主面板 ====================
    function createPanel() {
        const panel = document.createElement('div');
        panel.id = 'zhixue-grading-panel';
        panel.style.cssText = `
            position: fixed;
            bottom: 70px;
            left: 20px;
            width: 400px;
            max-height: 600px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
            z-index: 2147483647;
            display: none;
            overflow: hidden;
            border: 1px solid #E0E0E0;
        `;

        panel.innerHTML = `
            <div class="panel-header" style="
                background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
                color: white;
                padding: 16px 20px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <span style="font-size: 16px; font-weight: bold;">智能阅卷助手</span>
                <button id="close-panel" style="
                    background: rgba(255,255,255,0.2);
                    border: none;
                    color: white;
                    width: 28px;
                    height: 28px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 18px;
                    line-height: 1;
                ">×</button>
            </div>
            <div class="panel-body" style="padding: 20px;"></div>
        `;

        document.body.appendChild(panel);

        // 绑定关闭事件
        document.getElementById('close-panel').addEventListener('click', () => {
            togglePanel();
        });

        return panel;
    }

    // ==================== 切换面板显示/隐藏 ====================
    function togglePanel() {
        const panel = document.getElementById('zhixue-grading-panel');
        state.isExpanded = !state.isExpanded;

        if (state.isExpanded) {
            panel.style.display = 'block';
            renderCurrentStep();
        } else {
            panel.style.display = 'none';
            clearSelectionBox();
        }
    }

    // ==================== 渲染当前步骤 ====================
    function renderCurrentStep() {
        const panelBody = document.querySelector('.panel-body');

        if (state.currentStep === 1) {
            renderStep1(panelBody);
        } else if (state.currentStep === 2) {
            renderStep2(panelBody);
        } else if (state.currentStep === 3) {
            renderStep3(panelBody);
        }
    }

    // ==================== 步骤1：选择答题卡区域 ====================
    function renderStep1(container) {
        container.innerHTML = `
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #333; margin-bottom: 8px; font-weight: bold;">步骤 1：选择答题卡区域</div>
                <p style="font-size: 12px; color: #666; margin-bottom: 12px; line-height: 1.5;">
                    请用鼠标框选页面上的学生答题卡区域。框选后，系统将只分析该区域的内容。
                </p>
            </div>
            <div style="display: flex; gap: 10px; margin-bottom: 16px;">
                <div style="flex: 1;">
                    <label style="font-size: 12px; color: #666; display: block; margin-bottom: 6px;">API 地址</label>
                    <input type="text" id="api-url" value="${state.apiBaseUrl}"
                           style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 12px; box-sizing: border-box;">
                </div>
                <div style="flex: 1;">
                    <label style="font-size: 12px; color: #666; display: block; margin-bottom: 6px;">模型选择</label>
                    <select id="model-select" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 12px; box-sizing: border-box;">
                        <option value="doubao-seed-1-6-vision-250815" ${state.selectedModel === 'doubao-seed-1-6-vision-250815' ? 'selected' : ''}>豆包视觉模型</option>
                        <option value="doubao-seed-1-8-251228" ${state.selectedModel === 'doubao-seed-1-8-251228' ? 'selected' : ''}>豆包多模态模型</option>
                        <option value="deepseek-v3-2-251201" ${state.selectedModel === 'deepseek-v3-2-251201' ? 'selected' : ''}>DeepSeek V3.2</option>
                    </select>
                </div>
            </div>
            <button id="start-selection" style="
                width: 100%;
                padding: 12px;
                background: linear-gradient(135deg, #2196F3 0%, #1976D2 100%);
                color: white;
                border: none;
                border-radius: 6px;
                font-size: 14px;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.3s ease;
            ">开始框选答题卡</button>
            ${state.selectedArea ? `
                <div style="margin-top: 12px; padding: 10px; background: #E3F2FD; border-radius: 6px; border-left: 3px solid #2196F3;">
                    <div style="font-size: 12px; color: #1976D2; font-weight: bold;">已选择区域</div>
                    <div style="font-size: 11px; color: #666; margin-top: 4px;">
                        位置: (${state.selectedArea.x.toFixed(2)}, ${state.selectedArea.y.toFixed(2)})<br>
                        尺寸: ${state.selectedArea.width.toFixed(2)} × ${state.selectedArea.height.toFixed(2)}
                    </div>
                </div>
            ` : ''}
        `;

        // 绑定事件
        document.getElementById('start-selection').addEventListener('click', startSelection);
        document.getElementById('api-url').addEventListener('change', (e) => {
            state.apiBaseUrl = e.target.value;
        });
        document.getElementById('model-select').addEventListener('change', (e) => {
            state.selectedModel = e.target.value;
        });
    }

    // ==================== 开始框选 ====================
    function startSelection() {
        const button = document.getElementById('start-selection');
        button.textContent = '请在页面上框选答题卡区域...';
        button.style.background = '#FF9800';
        button.disabled = true;

        document.body.style.cursor = 'crosshair';

        let isSelecting = false;
        let startX, startY, endX, endY;

        const onMouseDown = (e) => {
            isSelecting = true;
            startX = e.clientX;
            startY = e.clientY;

            // 创建临时框选元素
            state.selectionBox = document.createElement('div');
            state.selectionBox.style.cssText = `
                position: fixed;
                left: ${startX}px;
                top: ${startY}px;
                width: 0;
                height: 0;
                border: 3px solid ${CONFIG.selectionBoxColor};
                background: rgba(33, 150, 243, 0.1);
                pointer-events: none;
                z-index: 2147483646;
                box-shadow: 0 0 10px rgba(33, 150, 243, 0.5);
            `;
            document.body.appendChild(state.selectionBox);
        };

        const onMouseMove = (e) => {
            if (!isSelecting) return;

            const currentX = e.clientX;
            const currentY = e.clientY;

            const left = Math.min(startX, currentX);
            const top = Math.min(startY, currentY);
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);

            state.selectionBox.style.left = left + 'px';
            state.selectionBox.style.top = top + 'px';
            state.selectionBox.style.width = width + 'px';
            state.selectionBox.style.height = height + 'px';
        };

        const onMouseUp = (e) => {
            if (!isSelecting) return;
            isSelecting = false;

            const endX = e.clientX;
            const endY = e.clientY;

            const left = Math.min(startX, endX);
            const top = Math.min(startY, endY);
            const width = Math.abs(endX - startX);
            const height = Math.abs(endY - startY);

            // 如果框选太小，则取消
            if (width < 50 || height < 50) {
                clearSelectionBox();
                document.body.style.cursor = 'default';
                button.textContent = '开始框选答题卡';
                button.style.background = 'linear-gradient(135deg, #2196F3 0%, #1976D2 100%)';
                button.disabled = false;
                return;
            }

            // 保存框选区域
            state.selectedArea = {
                x: left,
                y: top,
                width: width,
                height: height,
            };

            // 移除事件监听
            document.removeEventListener('mousedown', onMouseDown);
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            document.body.style.cursor = 'default';

            // 更新按钮状态
            button.textContent = '框选完成，下一步';
            button.style.background = 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)';
            button.disabled = false;
            button.onclick = () => {
                state.currentStep = 2;
                renderCurrentStep();
            };
        };

        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    }

    // ==================== 清除框选框 ====================
    function clearSelectionBox() {
        if (state.selectionBox) {
            state.selectionBox.remove();
            state.selectionBox = null;
        }
    }

    // ==================== 步骤2：上传评分标准 ====================
    function renderStep2(container) {
        container.innerHTML = `
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #333; margin-bottom: 8px; font-weight: bold;">步骤 2：上传评分标准</div>
                <p style="font-size: 12px; color: #666; margin-bottom: 12px; line-height: 1.5;">
                    请上传评分标准图片（可以是手写的）。系统将根据此标准进行自动评分。
                </p>
            </div>
            <div id="upload-area" style="
                border: 2px dashed #2196F3;
                border-radius: 8px;
                padding: 30px 20px;
                text-align: center;
                cursor: pointer;
                transition: all 0.3s ease;
                background: #f5f5f5;
            ">
                <div style="font-size: 36px; color: #2196F3; margin-bottom: 10px;">📄</div>
                <div style="font-size: 13px; color: #666;">点击或拖拽上传评分标准图片</div>
                <div style="font-size: 11px; color: #999; margin-top: 6px;">支持 JPG、PNG 格式</div>
            </div>
            <input type="file" id="criteria-input" accept="image/*" style="display: none;">
            ${state.gradingCriteriaImage ? `
                <div style="margin-top: 12px; padding: 10px; background: #E8F5E9; border-radius: 6px; border-left: 3px solid #4CAF50;">
                    <div style="font-size: 12px; color: #2E7D32; font-weight: bold;">✓ 已上传评分标准</div>
                    <img id="criteria-preview" src="${state.gradingCriteriaImage}" style="max-width: 100%; max-height: 150px; margin-top: 8px; border-radius: 4px;">
                </div>
            ` : ''}
            <div style="display: flex; gap: 10px; margin-top: 16px;">
                <button id="prev-step" style="
                    flex: 1;
                    padding: 12px;
                    background: #E0E0E0;
                    color: #333;
                    border: none;
                    border-radius: 6px;
                    font-size: 14px;
                    cursor: pointer;
                ">上一步</button>
                <button id="next-step" style="
                    flex: 2;
                    padding: 12px;
                    background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);
                    color: white;
                    border: none;
                    border-radius: 6px;
                    font-size: 14px;
                    font-weight: bold;
                    cursor: pointer;
                    ${!state.gradingCriteriaImage ? 'opacity: 0.5; cursor: not-allowed;' : ''}
                ">开始阅卷</button>
            </div>
        `;

        // 绑定事件
        const uploadArea = document.getElementById('upload-area');
        const criteriaInput = document.getElementById('criteria-input');

        uploadArea.addEventListener('click', () => criteriaInput.click());
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.background = '#E3F2FD';
        });
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.background = '#f5f5f5';
        });
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.background = '#f5f5f5';
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                handleCriteriaUpload(file);
            }
        });

        criteriaInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                handleCriteriaUpload(file);
            }
        });

        document.getElementById('prev-step').addEventListener('click', () => {
            state.currentStep = 1;
            renderCurrentStep();
        });

        document.getElementById('next-step').addEventListener('click', () => {
            if (state.gradingCriteriaImage) {
                state.currentStep = 3;
                renderCurrentStep();
                startGrading();
            }
        });
    }

    // ==================== 处理评分标准上传 ====================
    function handleCriteriaUpload(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            state.gradingCriteriaImage = e.target.result;
            renderCurrentStep();
        };
        reader.readAsDataURL(file);
    }

    // ==================== 步骤3：阅卷中/完成 ====================
    function renderStep3(container) {
        container.innerHTML = `
            <div style="margin-bottom: 16px;">
                <div style="font-size: 14px; color: #333; margin-bottom: 8px; font-weight: bold;">步骤 3：正在阅卷</div>
                <p style="font-size: 12px; color: #666; margin-bottom: 12px; line-height: 1.5;">
                    系统正在分析答题卡并根据评分标准进行评分，请稍候...
                </p>
            </div>
            <div id="grading-status" style="
                padding: 20px;
                background: #f5f5f5;
                border-radius: 8px;
                text-align: center;
            ">
                <div style="font-size: 24px; margin-bottom: 10px;">⏳</div>
                <div style="font-size: 13px; color: #666;">正在识别答题卡...</div>
            </div>
            <div id="grading-result" style="margin-top: 16px; display: none;">
                <div id="result-summary" style="
                    padding: 15px;
                    background: #E8F5E9;
                    border-radius: 8px;
                    border-left: 4px solid #4CAF50;
                    margin-bottom: 12px;
                "></div>
                <div id="result-details" style="
                    max-height: 200px;
                    overflow-y: auto;
                    padding: 10px;
                    background: #f9f9f9;
                    border-radius: 8px;
                    border: 1px solid #E0E0E0;
                "></div>
            </div>
            <div style="display: flex; gap: 10px; margin-top: 16px;">
                <button id="reset-grading" style="
                    flex: 1;
                    padding: 12px;
                    background: #FF9800;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    font-size: 14px;
                    cursor: pointer;
                ">重新阅卷</button>
                <button id="close-panel-btn" style="
                    flex: 1;
                    padding: 12px;
                    background: #2196F3;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    font-size: 14px;
                    cursor: pointer;
                ">关闭</button>
            </div>
        `;

        document.getElementById('reset-grading').addEventListener('click', () => {
            clearScoreDisplays();
            state.currentStep = 1;
            renderCurrentStep();
        });

        document.getElementById('close-panel-btn').addEventListener('click', togglePanel);
    }

    // ==================== 开始阅卷 ====================
    async function startGrading() {
        const statusEl = document.getElementById('grading-status');
        const resultEl = document.getElementById('grading-result');

        try {
            // 1. 截取答题卡区域
            statusEl.innerHTML = `
                <div style="font-size: 24px; margin-bottom: 10px;">📸</div>
                <div style="font-size: 13px; color: #666;">正在截取答题卡区域...</div>
            `;

            const answerCardImage = await captureAnswerCard();

            // 2. 调用后端API进行评分
            statusEl.innerHTML = `
                <div style="font-size: 24px; margin-bottom: 10px;">🤖</div>
                <div style="font-size: 13px; color: #666;">正在使用AI进行评分...</div>
            `;

            const result = await callGradingAPI(answerCardImage, state.gradingCriteriaImage);

            // 3. 显示评分结果
            statusEl.style.display = 'none';
            resultEl.style.display = 'block';

            if (result.success) {
                displayGradingResult(result.result);
            } else {
                resultEl.innerHTML = `
                    <div style="padding: 15px; background: #FFEBEE; border-radius: 8px; border-left: 4px solid #F44336;">
                        <div style="font-size: 14px; color: #C62828; font-weight: bold;">评分失败</div>
                        <div style="font-size: 12px; color: #666; margin-top: 6px;">${result.error}</div>
                    </div>
                `;
            }

        } catch (error) {
            statusEl.innerHTML = `
                <div style="font-size: 24px; margin-bottom: 10px;">❌</div>
                <div style="font-size: 13px; color: #F44336;">阅卷出错：${error.message}</div>
            `;
        }
    }

    // ==================== 截取答题卡区域 ====================
    async function captureAnswerCard() {
        return new Promise((resolve, reject) => {
            // 使用 html2canvas 库截取指定区域
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
            script.onload = () => {
                const { x, y, width, height } = state.selectedArea;

                // 创建一个临时容器包含框选区域
                const tempDiv = document.createElement('div');
                tempDiv.style.cssText = `
                    position: fixed;
                    left: ${x}px;
                    top: ${y}px;
                    width: ${width}px;
                    height: ${height}px;
                    z-index: -9999;
                `;

                // 获取框选区域内的所有元素
                const elements = document.elementsFromPoint(x + width/2, y + height/2);
                // ... 这里需要更复杂的逻辑来精确截取区域
                // 简化版：使用body截图然后裁剪

                html2canvas(document.body, {
                    x: x,
                    y: y,
                    width: width,
                    height: height,
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    onclone: (clonedDoc) => {
                        // 克隆文档后可以做一些预处理
                    }
                }).then(canvas => {
                    const imageData = canvas.toDataURL('image/png');
                    resolve(imageData);
                }).catch(reject);
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // ==================== 调用评分API ====================
    function callGradingAPI(answerCard, criteria) {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'POST',
                url: `${state.apiBaseUrl}/grade`,
                headers: {
                    'Content-Type': 'application/json',
                },
                data: JSON.stringify({
                    answerCard: answerCard,
                    gradingCriteria: criteria,
                    model: state.selectedModel,
                }),
                onload: (response) => {
                    try {
                        const result = JSON.parse(response.responseText);
                        if (response.status === 200) {
                            resolve(result);
                        } else {
                            reject(new Error(result.error || '评分请求失败'));
                        }
                    } catch (e) {
                        reject(new Error('解析响应失败'));
                    }
                },
                onerror: (error) => {
                    reject(new Error('网络请求失败：' + error));
                },
                ontimeout: () => {
                    reject(new Error('请求超时'));
                },
                timeout: 60000, // 60秒超时
            });
        });
    }

    // ==================== 显示评分结果 ====================
    function displayGradingResult(result) {
        // 1. 显示结果摘要
        const summaryEl = document.getElementById('result-summary');
        if (result.totalScore !== undefined) {
            summaryEl.innerHTML = `
                <div style="font-size: 16px; color: #2E7D32; font-weight: bold; margin-bottom: 6px;">
                    总分：<span style="font-size: 24px;">${result.totalScore}</span> 分
                </div>
                <div style="font-size: 12px; color: #666;">${result.summary || '阅卷完成'}</div>
            `;
        } else if (result.rawResponse) {
            summaryEl.innerHTML = `
                <div style="font-size: 14px; color: #2E7D32; font-weight: bold; margin-bottom: 6px;">
                    阅卷完成（原始结果）
                </div>
                <div style="font-size: 12px; color: #666; word-break: break-all;">${result.rawResponse.substring(0, 200)}...</div>
            `;
        }

        // 2. 显示详细结果
        const detailsEl = document.getElementById('result-details');
        if (result.questions && result.questions.length > 0) {
            detailsEl.innerHTML = result.questions.map((q, index) => `
                <div style="
                    padding: 10px;
                    margin-bottom: 8px;
                    background: white;
                    border-radius: 6px;
                    border-left: 3px solid ${q.score > 0 ? '#4CAF50' : '#F44336'};
                ">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 13px; font-weight: bold; color: #333;">题目 ${q.number}</span>
                        <span style="
                            font-size: 16px;
                            font-weight: bold;
                            color: ${CONFIG.scoreColor};
                        ">${q.score}/${q.maxScore}</span>
                    </div>
                </div>
            `).join('');
        }

        // 3. 在页面上显示分数
        if (result.questions && result.questions.length > 0) {
            displayScoresOnPage(result.questions);
        }
    }

    // ==================== 在页面上显示分数 ====================
    function displayScoresOnPage(questions) {
        const { x, y, width, height } = state.selectedArea;

        questions.forEach((q, index) => {
            if (q.position) {
                // 计算实际位置
                const posX = x + q.position.x * width;
                const posY = y + q.position.y * height;

                const scoreLabel = document.createElement('div');
                scoreLabel.innerHTML = `${q.score}分`;
                scoreLabel.style.cssText = `
                    position: fixed;
                    left: ${posX}px;
                    top: ${posY}px;
                    background: rgba(156, 39, 176, 0.95);
                    color: white;
                    padding: 6px 12px;
                    border-radius: 4px;
                    font-size: 18px;
                    font-weight: bold;
                    z-index: 2147483645;
                    box-shadow: 0 2px 8px rgba(156, 39, 176, 0.5);
                    transform: translate(-50%, -50%);
                    white-space: nowrap;
                `;

                document.body.appendChild(scoreLabel);
            }
        });
    }

    // ==================== 清除分数显示 ====================
    function clearScoreDisplays() {
        // 清除所有分数标签（根据样式识别）
        const scores = document.querySelectorAll('[style*="rgba(156, 39, 176, 0.95)"]');
        scores.forEach(el => el.remove());
    }

    // ==================== 初始化 ====================
    function init() {
        // 等待页面完全加载
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', init);
            return;
        }

        // 创建UI
        createMainButton();
        createPanel();

        console.log('洋洋得意智障阅卷插件已启动');
    }

    // 启动插件
    init();

})();
