//=============================================================================
// K_AVGqte.js
//=============================================================================

/*:
 * @target MV
 * @plugindesc QTE系统（进度条/判定条），判定区和光标颜色已修正
 * @author 虚构
 * @param Default Time Limit
 * @desc 默认时间限制（秒）
 * @default 5
 * @param Default Required Presses
 * @desc 默认需要按下的次数（模式0）或成功判定次数（模式1）
 * @default 10
 * @param QTE Mode
 * @desc 0=连打进度条；1=Undertale式判定条
 * @default 0
 * @param Judge Range Ratio
 * @desc 判定范围占判定条宽度的比例（0.01~1.0，仅模式1有效）
 * @default 0.2
 * @param Cursor Speed
 * @desc 光标移动速度（像素/秒，仅模式1有效）
 * @default 200
 * @param Success SE
 * @desc 成功时播放的音效
 * @default Decision1
 * @param Failure SE
 * @desc 失败时播放的音效
 * @default Cancel1
 * @param Judgement Miss SE
 * @desc 判定失败时的音效（留空沿用失败音效，填none则不播放）
 * @default Cancel1
 * @param Count Mouse Clicks
 * @desc 是否计算鼠标点击
 * @default true
 * @param Count Mouse Buttons
 * @desc 计算的鼠标按钮（1=左键，2=中键，3=右键）
 * @default [1,3]
 * @help
 * 启动QTE命令： QTE_START [次数] [时间] [模式] [判定比例] [速度]
 * 例如： QTE_START 10 5 1 0.25 300
 * 检查结果： QTE.result() === "success"
 */

(function() {
    'use strict';
    
    // 修复nw.js兼容性问题
    if (typeof require !== 'undefined' && require('nw.gui') && require('nw.gui').Window) {
        var win = require('nw.gui').Window.get();
        if (win && typeof win.isDevToolsOpen === 'function') {
        } else if (win) {
            win.isDevToolsOpen = function() { return false; };
        }
    }
    
    // 参数解析
    var parameters = PluginManager.parameters('K_AVGqte');
    var defaultTimeLimit = Number(parameters['Default Time Limit'] || 5);
    var defaultRequiredPresses = Number(parameters['Default Required Presses'] || 10);
    var qteMode = Number(parameters['QTE Mode'] || 0);
    var judgeRangeRatio = Number(parameters['Judge Range Ratio'] || 0.2);
    var cursorSpeed = Number(parameters['Cursor Speed'] || 200);
    var successSE = parameters['Success SE'] || 'Decision1';
    var failureSE = parameters['Failure SE'] || 'Cancel1';
    var missSE = parameters['Judgement Miss SE'] || failureSE;
    var countMouseClicks = String(parameters['Count Mouse Clicks'] || 'true') === 'true';
    var countMouseButtons = JSON.parse(parameters['Count Mouse Buttons'] || '[1, 3]');

    // 存储QTE状态
    var qteActive = false;
    var qteResult = null;
    var pressCount = 0;
    var successCount = 0;
    var requiredPresses = defaultRequiredPresses;
    var timeLimit = defaultTimeLimit;
    var timeRemaining = 0;
    var currentMode = qteMode;
    var cursorSpeedValue = cursorSpeed;
    var judgeRatioValue = judgeRangeRatio;
    var qteStartTime = 0;
    var qteWindow = null;
    var avgButtons = [];
    var avgInterfaceVisible = true;

    // QTE窗口类
    function Window_QTE() {
        this.initialize.apply(this, arguments);
    }

    Window_QTE.prototype = Object.create(Window_Base.prototype);
    Window_QTE.prototype.constructor = Window_QTE;

    Window_QTE.prototype.initialize = function(x, y, width, height, mode) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.opacity = 200;
        this._qteMode = (mode !== undefined) ? mode : 0;
        this.refresh();
    };

    Window_QTE.prototype.standardFontSize = function() {
        return 20;
    };

    Window_QTE.prototype.lineHeight = function() {
        return 24;
    };

    Window_QTE.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        if (!qteActive || !this.visible) return;
        var elapsed = (Date.now() - qteStartTime) / 1000;
        timeRemaining = Math.max(0, timeLimit - elapsed);
        if (timeRemaining <= 0) {
            endQte(false);
            return;
        }
        this.refresh();
    };

    Window_QTE.prototype.refresh = function() {
        if (this.contents) {
            this.contents.clear();
            this.drawContents();
        }
    };

    Window_QTE.prototype.drawContents = function() {
        if (!this.contents) return;
        this.contents.fontSize = this.standardFontSize();
        // 绘制内面板背景
        var margin = 6;
        var panelX = margin;
        var panelY = margin;
        var panelW = this.width - margin * 2;
        var panelH = this.height - margin * 2;
        this.contents.fillRect(panelX, panelY, panelW, panelH, this.gaugeBackColor());
        var borderColor = this.textColor(0);
        this.contents.fillRect(panelX, panelY, panelW, 1, borderColor);
        this.contents.fillRect(panelX + panelW - 1, panelY, 1, panelH, borderColor);
        this.contents.fillRect(panelX, panelY + panelH - 1, panelW, 1, borderColor);
        this.contents.fillRect(panelX, panelY, 1, panelH, borderColor);

        if (this._qteMode === 0) {
            this.drawMode0();
        } else {
            this.drawMode1();
        }
    };

    // 绘制标题栏（已去掉背景色块）
    Window_QTE.prototype.drawTitleBar = function(title) {
        var titleY = 12;
        var titleH = 30;
        // 不再绘制背景，只画文字
        this.changeTextColor(this.textColor(24)); // 白色文字
        this.drawText(title, 0, titleY, this.width, 'center');
    };

    // 绘制水平进度条
    Window_QTE.prototype.drawBar = function(label, x, y, w, h, progress, colorIndex, suffix) {
        this.changeTextColor(this.systemColor());
        this.drawText(label, x, y, 80, h, 'left');
        var barX = x + 85;
        this.contents.fillRect(barX, y, w, h, this.gaugeBackColor());
        var fillW = Math.max(1, Math.floor(w * progress));
        this.contents.fillRect(barX, y, fillW, h, this.textColor(colorIndex));
        var borderColor = this.textColor(0);
        this.contents.fillRect(barX, y, w, 1, borderColor);
        this.contents.fillRect(barX + w - 1, y, 1, h, borderColor);
        this.contents.fillRect(barX, y + h - 1, w, 1, borderColor);
        this.contents.fillRect(barX, y, 1, h, borderColor);
        this.changeTextColor(this.normalColor());
        this.drawText(suffix, barX + w + 6, y, 50, h, 'left');
    };

    // 模式0：连续按键UI
    Window_QTE.prototype.drawMode0 = function() {
        this.drawTitleBar('▼连打QTE▼');
        this.drawBar('剩余时间', 10, 50, 220, 22, timeRemaining / timeLimit, 10, Math.ceil(timeRemaining) + 's');
        var pressProgress = requiredPresses > 0 ? pressCount / requiredPresses : 0;
        this.drawBar('连打进度', 10, 80, 220, 22, pressProgress, 20, Math.floor(pressProgress * 100) + '%');
        var tipY = this.contents.height - 20;
        this.changeTextColor(this.systemColor());
        this.drawText('● 点击鼠标 / 按任意键连打', 0, tipY, this.width, 'center');
    };

    // 模式1：判定条UI
    Window_QTE.prototype.getCursorPosition = function() {
        var barWidth = this.width - 150;
        var totalDistance = 2 * barWidth;
        var elapsed = (Date.now() - qteStartTime) / 1000;
        var posInPeriod = (elapsed * cursorSpeedValue) % totalDistance;
        if (posInPeriod < barWidth) {
            return posInPeriod;
        } else {
            return totalDistance - posInPeriod;
        }
    };

    Window_QTE.prototype.checkHit = function(cursorPos) {
        var barWidth = this.width - 150;
        var judgeWidth = barWidth * judgeRatioValue;
        var center = barWidth / 2;
        var minX = center - judgeWidth / 2;
        var maxX = center + judgeWidth / 2;
        return (cursorPos >= minX && cursorPos <= maxX);
    };

    Window_QTE.prototype.drawMode1 = function() {
        this.drawTitleBar('◆判定QTE◆');
        this.drawBar('剩余时间', 10, 50, 220, 22, timeRemaining / timeLimit, 10, Math.ceil(timeRemaining) + 's');
        this.changeTextColor(this.normalColor());
        this.drawText('成功次数：' + successCount + ' / ' + requiredPresses, 0, 80, this.width, 'center');

        // 判定条背景、判定区、光标
        var barY = 115;
        var barHeight = 24;
        var barWidth = this.width - 150;
        var barX = (this.width - barWidth) / 2;

        this.contents.fillRect(barX, barY, barWidth, barHeight, this.gaugeBackColor());

        // 判定区域（强制白色）
        var judgeWidth = Math.floor(barWidth * judgeRatioValue);
        var judgeX = barX + Math.floor((barWidth - judgeWidth) / 2);
        this.contents.fillRect(judgeX, barY, judgeWidth, barHeight, '#ffffff'); // 直接传颜色字符串

        // 边框
        var borderColor = this.textColor(0);
        this.contents.fillRect(barX, barY, barWidth, 1, borderColor);
        this.contents.fillRect(barX + barWidth - 1, barY, 1, barHeight, borderColor);
        this.contents.fillRect(barX, barY + barHeight - 1, barWidth, 1, borderColor);
        this.contents.fillRect(barX, barY, 1, barHeight, borderColor);

        // 光标（强制亮黄色）
        var cursorPos = this.getCursorPosition();
        var cursorX = barX + cursorPos;
        this.contents.fillRect(cursorX - 2, barY - 6, 4, barHeight + 12, '#ffff00'); // 直接传颜色字符串

        // 底部提示
        var tipY = this.contents.height - 25;
        this.changeTextColor(this.systemColor());
        this.drawText('● 在白色区域按下任意键或鼠标', 0, tipY, this.width, 'center');
    };

    // 查找AVG系统按钮
    function findAVGButtons() {
        avgButtons = [];
        if (SceneManager._scene && SceneManager._scene._saveButton) avgButtons.push(SceneManager._scene._saveButton);
        if (SceneManager._scene && SceneManager._scene._loadButton) avgButtons.push(SceneManager._scene._loadButton);
        if (SceneManager._scene && SceneManager._scene._logButton) avgButtons.push(SceneManager._scene._logButton);
        return avgButtons.length > 0;
    }

    // 处理按键/点击
    function handleInput() {
        if (!qteActive) return;

        if (currentMode === 0) {
            pressCount++;
            if (qteWindow) qteWindow.refresh();
            if (pressCount >= requiredPresses) {
                endQte(true);
            }
        } else if (currentMode === 1 && qteWindow) {
            var cursorPos = qteWindow.getCursorPosition();
            var isHit = qteWindow.checkHit(cursorPos);
            if (isHit) {
                successCount++;
                playSoundEffect('Decision1');
                if (qteWindow) qteWindow.refresh();
                if (successCount >= requiredPresses) {
                    endQte(true);
                }
            } else {
                if (missSE && missSE.toLowerCase() !== 'none' && missSE !== '') {
                    playSoundEffect(missSE);
                }
            }
        }
    }

    // 开始QTE
    function startQte(reqPresses, limit, mode, judgeRatio, speed) {
        requiredPresses = Number(reqPresses) || defaultRequiredPresses;
        timeLimit = Number(limit) || defaultTimeLimit;
        currentMode = (mode !== null && mode !== undefined) ? Number(mode) : qteMode;
        judgeRatioValue = (judgeRatio !== null && judgeRatio !== undefined) ? Number(judgeRatio) : judgeRangeRatio;
        speed = (speed !== null && speed !== undefined) ? Number(speed) : cursorSpeed;
        cursorSpeedValue = speed;

        if (requiredPresses <= 0) requiredPresses = defaultRequiredPresses;
        if (timeLimit <= 0) timeLimit = defaultTimeLimit;
        if (judgeRatioValue <= 0) judgeRatioValue = 0.01;
        if (judgeRatioValue > 1) judgeRatioValue = 1;
        if (cursorSpeedValue <= 0) cursorSpeedValue = 200;

        pressCount = 0;
        successCount = 0;
        timeRemaining = timeLimit;
        qteActive = true;
        qteResult = null;

        if (findAVGButtons()) {
            avgInterfaceVisible = avgButtons[0].visible;
            avgButtons.forEach(function(button) { button.hide(); });
        }

        // 窗口尺寸
        var width = 420;
        var height = (currentMode === 1) ? 240 : 180;
        var x = (Graphics.width - width) / 2;
        var y = Graphics.height - height - 80;

        qteWindow = new Window_QTE(x, y, width, height, currentMode);
        SceneManager._scene.addWindow(qteWindow);

        qteStartTime = Date.now();

        var keyHandler = function(event) {
            if (!qteActive) return;
            var excludedKeys = [16, 17, 18, 91, 92, 93, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123];
            if (excludedKeys.indexOf(event.keyCode) !== -1) return;
            handleInput();
        };

        var mouseHandler = function(event) {
            if (!qteActive || !countMouseClicks) return;
            if (countMouseButtons.indexOf(event.button + 1) !== -1) {
                handleInput();
            }
        };

        document.addEventListener('keydown', keyHandler);
        document.addEventListener('mousedown', mouseHandler);
        qteWindow.keyHandler = keyHandler;
        qteWindow.mouseHandler = mouseHandler;

        var touchHandler = function(event) {
            if (!qteActive || !countMouseClicks) return;
            handleInput();
            event.preventDefault();
        };
        document.addEventListener('touchstart', touchHandler);
        document.addEventListener('touchend', touchHandler);
        qteWindow.touchHandler = touchHandler;
    }

    function playSoundEffect(seName) {
        try {
            AudioManager.playSe({name: seName, volume: 90, pitch: 100, pan: 0});
            return true;
        } catch (e) {
            return false;
        }
    }

    function endQte(success) {
        qteActive = false;
        qteResult = success ? "success" : "failure";

        if (avgButtons.length > 0 && avgInterfaceVisible) {
            avgButtons.forEach(function(button) { button.show(); });
        }

        if (success) {
            playSoundEffect(successSE);
        } else {
            playSoundEffect(failureSE);
        }

        if (qteWindow) {
            if (qteWindow.keyHandler) {
                document.removeEventListener('keydown', qteWindow.keyHandler);
                delete qteWindow.keyHandler;
            }
            if (qteWindow.mouseHandler) {
                document.removeEventListener('mousedown', qteWindow.mouseHandler);
                delete qteWindow.mouseHandler;
            }
            if (qteWindow.touchHandler) {
                document.removeEventListener('touchstart', qteWindow.touchHandler);
                document.removeEventListener('touchend', qteWindow.touchHandler);
                delete qteWindow.touchHandler;
            }
            qteWindow.close();
            qteWindow = null;
        }

        avgButtons = [];
    }

    // 插件命令
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);

        if (command.toLowerCase() === "qte_start") {
            var reqPresses = (args.length > 0 && !isNaN(parseInt(args[0]))) ? parseInt(args[0]) : null;
            var timeLimit  = (args.length > 1 && !isNaN(parseInt(args[1]))) ? parseInt(args[1]) : null;
            var mode       = (args.length > 2 && !isNaN(parseInt(args[2]))) ? parseInt(args[2]) : null;
            var judgeRatio = (args.length > 3 && !isNaN(parseFloat(args[3]))) ? parseFloat(args[3]) : null;
            var speed      = (args.length > 4 && !isNaN(parseFloat(args[4]))) ? parseFloat(args[4]) : null;
            startQte(reqPresses, timeLimit, mode, judgeRatio, speed);
        } else if (command.toLowerCase() === "qte_jump") {
            if (args.length >= 2) {
                if (qteResult === "success") {
                    this.jumpTo(parseInt(args[0]));
                } else if (qteResult === "failure") {
                    this.jumpTo(parseInt(args[1]));
                }
            }
        }
    };

    // 全局访问方法
    var QTE_System = {
        start: startQte,
        result: function() { return qteResult; },
        isActive: function() { return qteActive; },
        getRemainingTime: function() { return timeRemaining; },
        getPressCount: function() { return pressCount; },
        getSuccessCount: function() { return successCount; },
        getRequiredPresses: function() { return requiredPresses; }
    };
    window.QTE = QTE_System;
})();