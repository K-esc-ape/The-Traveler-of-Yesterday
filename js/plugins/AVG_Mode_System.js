// AVG_Mode_System.js
// 为RPG Maker MV设计的AVG模式系统插件 - 完全重制版

/*:
 * @plugindesc 在游戏中添加AVG模式的存档、读档和文本记录功能
 * @author 你的名字
 *
 * @param Button Opacity
 * @desc 按钮窗口透明度 (0-255)
 * @default 200
 *
 * @param Log Opacity
 * @desc 文本记录窗口透明度 (0-255)
 * @default 220
 *
 * @param Log Title
 * @desc 消息记录窗口标题
 * @default 最近消息
 *
 * @param Empty Log Text
 * @desc 没有消息记录时显示的文本
 * @default 暂无对话记录
 *
 * @param Return Button Text
 * @desc 返回按钮文本
 * @default 返回
 *
 * @param Message Button Text
 * @desc 消息按钮文本
 * @default 消息
 *
 * @help
 * 使用说明：
 * 这个插件会在游戏右上角添加AVG模式的存档、读档和文本记录按钮。
 * 文本记录会自动记录所有对话，点击消息按钮会展开一个显示最近5条消息的窗口。
 */

(function() {

    // 参数获取
    var parameters = PluginManager.parameters('AVG_Mode_System');
    var buttonOpacity = Number(parameters['Button Opacity'] || 200);
    var logOpacity = Number(parameters['Log Opacity'] || 220);
    var logTitle = String(parameters['Log Title'] || "最近消息");
    var emptyLogText = String(parameters['Empty Log Text'] || "暂无对话记录");
    var returnButtonText = String(parameters['Return Button Text'] || "返回");
    var messageButtonText = String(parameters['Message Button Text'] || "消息");

    // 存储所有消息历史
    var _messageHistory = [];
    var _avgInterfaceVisible = true;

    // 覆盖Window_Message的addText方法，以便记录所有消息
    var _Window_Message_addText = Window_Message.prototype.addText;
    Window_Message.prototype.addText = function(text) {
        _Window_Message_addText.call(this, text);
        // 将文本添加到历史记录
        if (text && text.trim().length > 0) {
            _messageHistory.push(text);
            // 只保留最近50条记录，避免内存占用过大
            if (_messageHistory.length > 50) {
                _messageHistory.shift();
            }
        }
    };

    // 自定义文本记录窗口
    function Window_LogViewer() {
        this.initialize.apply(this, arguments);
    }

    Window_LogViewer.prototype = Object.create(Window_Base.prototype);
    Window_LogViewer.prototype.constructor = Window_LogViewer;

    Window_LogViewer.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.opacity = logOpacity;
        this.hide();
        this.deactivate();
        this.refresh();
    };

    Window_LogViewer.prototype.standardFontSize = function() {
        return 20;
    };

    Window_LogViewer.prototype.lineHeight = function() {
        return 30;
    };

    Window_LogViewer.prototype.refresh = function() {
        this.contents.clear();
        this.drawAllText();
    };

    Window_LogViewer.prototype.drawAllText = function() {
        // 确保内容已创建
        if (!this.contents) {
            this.createContents();
        }
        
        // 重置字体设置
        this.resetFontSettings();
        
        // 绘制标题
        this.changeTextColor(this.normalColor());
        this.drawText(logTitle, this.width / 2 - 60, 10, 120, 'center');
        
        // 绘制分隔线
        this.contents.fillRect(20, 40, this.width - 40, 2, this.textColor(0));
        
        // 如果没有历史记录
        if (_messageHistory.length === 0) {
            this.drawText(emptyLogText, 0, 80, this.width, 'center');
            return;
        }
        
        // 获取最近5条消息
        var recentMessages = _messageHistory.slice(-5);
        
        // 绘制最近5条消息
        for (var i = 0; i < recentMessages.length; i++) {
            var message = recentMessages[i];
            var y = 60 + i * this.lineHeight();
            
            // 绘制消息编号
            this.changeTextColor(this.textColor(10));
            this.drawText((i + 1) + ".", 30, y, 30, 'left');
            
            // 绘制消息内容
            this.changeTextColor(this.normalColor());
            this.drawTextEx(message, 60, y, this.width - 70);
        }
        
        // 绘制返回按钮
        this.drawReturnButton();
    };

    Window_LogViewer.prototype.drawReturnButton = function() {
        var buttonWidth = 100;
        var buttonHeight = 30;
        var buttonX = (this.width - buttonWidth) / 2;
        var buttonY = this.height - 40;
        
        // 绘制按钮背景
        this.contents.fillRect(buttonX, buttonY, buttonWidth, buttonHeight, this.gaugeBackColor());
        
        // 绘制按钮边框
        var borderColor = this.textColor(0);
        this.contents.fillRect(buttonX, buttonY, buttonWidth, 2, borderColor);
        this.contents.fillRect(buttonX + buttonWidth - 2, buttonY, 2, buttonHeight, borderColor);
        this.contents.fillRect(buttonX, buttonY + buttonHeight - 2, buttonWidth, 2, borderColor);
        this.contents.fillRect(buttonX, buttonY, 2, buttonHeight, borderColor);
        
        // 绘制按钮文本
        this.changeTextColor(this.normalColor());
        this.drawText(returnButtonText, buttonX, buttonY + 5, buttonWidth, 'center');
        
        // 保存按钮位置用于点击检测
        this._returnButtonRect = {
            x: buttonX,
            y: buttonY,
            width: buttonWidth,
            height: buttonHeight
        };
    };

    Window_LogViewer.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        if (this.isOpen() && this.active) {
            this.processTouch();
        }
    };

    Window_LogViewer.prototype.processTouch = function() {
        if (TouchInput.isTriggered() || Input.isTriggered('ok') || Input.isTriggered('cancel')) {
            // 检查是否点击了返回按钮或按下取消键
            var x = TouchInput.x - this.x;
            var y = TouchInput.y - this.y;
            
            var clickedReturn = this._returnButtonRect && 
                x >= this._returnButtonRect.x && 
                y >= this._returnButtonRect.y && 
                x < this._returnButtonRect.x + this._returnButtonRect.width && 
                y < this._returnButtonRect.y + this._returnButtonRect.height;
                
            if (clickedReturn || Input.isTriggered('cancel')) {
                this.hide();
                // 恢复游戏状态
                $gameSystem.onEventEnd();
            }
        }
    };

    Window_LogViewer.prototype.show = function() {
        Window_Base.prototype.show.call(this);
        this.refresh();
        // 暂停游戏
        $gameSystem.onEventStart();
    };

    Window_LogViewer.prototype.hide = function() {
        Window_Base.prototype.hide.call(this);
        // 恢复游戏
        $gameSystem.onEventEnd();
    };

    // 基础按钮类
    function Window_AVGButton() {
        this.initialize.apply(this, arguments);
    }

    Window_AVGButton.prototype = Object.create(Window_Base.prototype);
    Window_AVGButton.prototype.constructor = Window_AVGButton;

    Window_AVGButton.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.opacity = buttonOpacity;
        this.refresh();
    };

    Window_AVGButton.prototype.standardFontSize = function() {
        return 20;
    };

    Window_AVGButton.prototype.drawButton = function(text) {
        // 确保内容已创建
        if (!this.contents) {
            this.createContents();
        }
        
        // 绘制按钮背景 - 使用窗口背景色
        var bgColor = this.gaugeBackColor();
        this.contents.fillRect(0, 0, this.width, this.height, bgColor);
        
        // 绘制按钮边框
        var borderColor = this.textColor(0);
        this.contents.fillRect(0, 0, this.width, 2, borderColor);
        this.contents.fillRect(this.width - 2, 0, 2, this.height, borderColor);
        this.contents.fillRect(0, this.height - 2, this.width, 2, borderColor);
        this.contents.fillRect(0, 0, 2, this.height, borderColor);
        
        // 绘制按钮文本
        this.resetFontSettings();
        this.changeTextColor(this.normalColor());
        var textWidth = this.textWidth(text);
        var textHeight = this.standardFontSize();
        this.drawText(text, (this.width - textWidth) / 2, (this.height - textHeight) / 2);
    };

    Window_AVGButton.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        if (this.isOpen() && this.active) {
            if (TouchInput.isTriggered() || Input.isTriggered('ok')) {
                this.processTouch();
            }
        }
    };

    // 自定义按钮窗口 - 存档按钮
    function Window_SaveButton() {
        this.initialize.apply(this, arguments);
    }

    Window_SaveButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_SaveButton.prototype.constructor = Window_SaveButton;

    Window_SaveButton.prototype.initialize = function(x, y, width, height) {
        Window_AVGButton.prototype.initialize.call(this, x, y, width, height);
    };

    Window_SaveButton.prototype.refresh = function() {
        this.contents.clear();
        this.drawButton("存档");
    };

    Window_SaveButton.prototype.processTouch = function() {
        // 直接使用TouchInput的坐标，转换为窗口本地坐标
        var x = TouchInput.x - this.x;
        var y = TouchInput.y - this.y;
        
        // 检查是否点击在窗口内
        if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
            SceneManager.push(Scene_Save);
        }
    };

    // 自定义按钮窗口 - 读档按钮
    function Window_LoadButton() {
        this.initialize.apply(this, arguments);
    }

    Window_LoadButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_LoadButton.prototype.constructor = Window_LoadButton;

    Window_LoadButton.prototype.initialize = function(x, y, width, height) {
        Window_AVGButton.prototype.initialize.call(this, x, y, width, height);
    };

    Window_LoadButton.prototype.refresh = function() {
        this.contents.clear();
        this.drawButton("读档");
    };

    Window_LoadButton.prototype.processTouch = function() {
        // 直接使用TouchInput的坐标，转换为窗口本地坐标
        var x = TouchInput.x - this.x;
        var y = TouchInput.y - this.y;
        
        // 检查是否点击在窗口内
        if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
            SceneManager.push(Scene_Load);
        }
    };

    // 自定义按钮窗口 - 记录按钮
    function Window_LogButton() {
        this.initialize.apply(this, arguments);
    }

    Window_LogButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_LogButton.prototype.constructor = Window_LogButton;

    Window_LogButton.prototype.initialize = function(x, y, width, height) {
        Window_AVGButton.prototype.initialize.call(this, x, y, width, height);
    };

    Window_LogButton.prototype.refresh = function() {
        this.contents.clear();
        this.drawButton(messageButtonText);
    };

    Window_LogButton.prototype.processTouch = function() {
        // 直接使用TouchInput的坐标，转换为窗口本地坐标
        var x = TouchInput.x - this.x;
        var y = TouchInput.y - this.y;
        
        // 检查是否点击在窗口内
        if (x >= 0 && y >= 0 && x < this.width && y < this.height) {
            if (this._logViewer) {
                if (this._logViewer.isOpen()) {
                    this._logViewer.hide();
                } else {
                    this._logViewer.show();
                    this._logViewer.activate();
                    this._logViewer.refresh();
                }
            }
        }
    };

    // 修改Scene_Map以添加我们的窗口
    var _Scene_Map_createAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function() {
        _Scene_Map_createAllWindows.call(this);
        this.createAVGWindows();
    };

    Scene_Map.prototype.createAVGWindows = function() {
        var buttonWidth = 80;
        var buttonHeight = 40;
        var buttonSpacing = 10;
        var startX = Graphics.boxWidth - buttonWidth - 20;
        var startY = 20;
        
        // 创建存档按钮
        this._saveButton = new Window_SaveButton(startX, startY, buttonWidth, buttonHeight);
        this.addWindow(this._saveButton);
        
        // 创建读档按钮
        this._loadButton = new Window_LoadButton(startX, startY + buttonHeight + buttonSpacing, buttonWidth, buttonHeight);
        this.addWindow(this._loadButton);
        
        // 创建记录按钮
        this._logButton = new Window_LogButton(startX, startY + (buttonHeight + buttonSpacing) * 2, buttonWidth, buttonHeight);
        this.addWindow(this._logButton);
        
        // 创建文本记录窗口 - 居中显示
        var logWidth = 500;
        var logHeight = 250;
        var logX = (Graphics.boxWidth - logWidth) / 2;
        var logY = (Graphics.boxHeight - logHeight) / 2;
        
        this._logViewerWindow = new Window_LogViewer(logX, logY, logWidth, logHeight);
        this.addWindow(this._logViewerWindow);
        
        // 让按钮可以访问日志窗口
        this._logButton._logViewer = this._logViewerWindow;
        
        // 初始隐藏日志窗口
        this._logViewerWindow.hide();
    };

    // 添加插件命令支持
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        if (command === 'AVGShowInterface') {
            _avgInterfaceVisible = true;
            if (SceneManager._scene._saveButton) {
                SceneManager._scene._saveButton.show();
                SceneManager._scene._loadButton.show();
                SceneManager._scene._logButton.show();
            }
        } else if (command === 'AVGHideInterface') {
            _avgInterfaceVisible = false;
            if (SceneManager._scene._saveButton) {
                SceneManager._scene._saveButton.hide();
                SceneManager._scene._loadButton.hide();
                SceneManager._scene._logButton.hide();
            }
            if (SceneManager._scene._logViewerWindow) {
                SceneManager._scene._logViewerWindow.hide();
            }
        }
    };

    // 确保文本颜色正确设置
    var _Window_Base_initialize = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(x, y, width, height) {
        _Window_Base_initialize.call(this, x, y, width, height);
        this.resetFontSettings();
    };

    // 添加resetFontSettings方法
    Window_Base.prototype.resetFontSettings = function() {
        this.contents.fontSize = this.standardFontSize();
        this.contents.fontFace = this.standardFontFace();
        this.resetTextColor();
    };

    // 修复Window_Base的drawText方法，确保使用正确的颜色
    var _Window_Base_drawText = Window_Base.prototype.drawText;
    Window_Base.prototype.drawText = function(text, x, y, maxWidth, align) {
        this.resetFontSettings();
        _Window_Base_drawText.call(this, text, x, y, maxWidth, align);
    };

    // 修复Window_Base的drawTextEx方法，确保使用正确的颜色
    var _Window_Base_drawTextEx = Window_Base.prototype.drawTextEx;
    Window_Base.prototype.drawTextEx = function(text, x, y, width) {
        this.resetFontSettings();
        return _Window_Base_drawTextEx.call(this, text, x, y, width);
    };

    // 添加事件开始和结束方法，用于暂停和恢复游戏
    Game_System.prototype.onEventStart = function() {
        this._isEventRunning = true;
    };

    Game_System.prototype.onEventEnd = function() {
        this._isEventRunning = false;
    };

    Game_System.prototype.isEventRunning = function() {
        return !!this._isEventRunning;
    };

    // 覆盖Scene_Map的update方法，在事件运行时暂停游戏
    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        if (!$gameSystem.isEventRunning()) {
            _Scene_Map_update.call(this);
        } else {
            this.updateChildren();
        }
    };

})();