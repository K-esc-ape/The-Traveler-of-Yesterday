// K_AVG.js（最终完整版：带参数调整 + 全局禁止菜单 + 系统退出按钮 + 鼠标拖拽翻阅）
// 为RPG Maker MV设计的AVG模式系统插件 - 消息记录带分隔线版

/*:
 * @plugindesc 在游戏中添加AVG模式的存档、读档、文本记录和物品合成功能
 * @author 虚构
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
 * @param AutoRun Speed
 * @desc 自动播放速度（帧数，越小越快）
 * @default 90
 *
 * @param AutoRun Click Position
 * @desc 自动播放点击位置格式: x,y (例如: 400,300)
 * @default 400,300
 *
 * @param Text Width
 * @desc 文本最大宽度（像素，0=禁用自动换行）
 * @default 0
 *
 * @param Line Left Margin
 * @desc 所有行统一的左缩进（像素，每一行都向右偏移）
 * @default 24
 *
 * @param First Line Indent
 * @desc 首行额外的缩进宽度（像素，仅当 Text Width > 0 时生效）
 * @default 0
 *
 * @param Face Offset X
 * @desc 脸图水平偏移量（负数向左）
 * @default 0
 *
 * @param Face Offset Y
 * @desc 脸图垂直偏移量（负数向上）
 * @default 0
 *
 * @help
 * 使用说明：
 * 这个插件会在游戏右上角添加AVG模式的存档、读档、文本记录和物品合成按钮。
 * 文本记录会自动记录所有对话，点击消息按钮会切换到消息记录场景。
 * 物品合成功能允许玩家将相关物品组合成新物品。说明框使用\n可以自动换行。
 * 存档、读档、消息记录、合成系统内右上角显示↙退出按钮，点击可关闭当前系统。
 * 合成系统下方说明框支持鼠标左键按住拖拽、滚轮以及键盘上下键翻阅完整说明。
 * 
 * 合成配方设置：
 * 在结果物品的备注栏中添加合成配方，格式为：
 * <synthesis: [物品ID1, 物品ID2, ...]>
 * 
 * 例如：
 * 在物品3的备注中添加：<synthesis: [1,2]>
 * 表示将物品1和物品2合成为物品3
 * 
 * 插件命令：
 * AVGShowInterface - 显示AVG界面按钮
 * AVGHideInterface - 隐藏AVG界面按钮
 * AVGClearLog - 清空消息记录
 * AVGClearSelection - 清空合成选择
 * AVGShowAutoButton - 显示自动播放按钮
 * AVGHideAutoButton - 隐藏自动播放按钮
 */

(function() {

    var parameters = PluginManager.parameters('K_AVG');
    var buttonOpacity = Number(parameters['Button Opacity'] || 200);
    var logOpacity = Number(parameters['Log Opacity'] || 220);
    var logTitle = String(parameters['Log Title'] || "最近消息");
    var emptyLogText = String(parameters['Empty Log Text'] || "暂无对话记录");
    var autoRunSpeed = Number(parameters['AutoRun Speed'] || 90);
    var autoRunClickPos = String(parameters['AutoRun Click Position'] || "400,300");
    var clickPos = autoRunClickPos.split(',').map(Number);
    var clickX = clickPos[0] || 400;
    var clickY = clickPos[1] || 300;
    var textWidthLimit = Number(parameters['Text Width'] || 0);
    var lineLeftMargin = Number(parameters['Line Left Margin'] || 24);
    var firstLineIndent = Number(parameters['First Line Indent'] || 0);
    var faceOffsetX = Number(parameters['Face Offset X'] || 0);
    var faceOffsetY = Number(parameters['Face Offset Y'] || 0);

    // ========== 防御式窗口宽度 ==========
    var _safeTextCanvas = null;
    function getSafeCanvas() {
        if (!_safeTextCanvas) {
            _safeTextCanvas = document.createElement('canvas');
            _safeTextCanvas.width = 1;
            _safeTextCanvas.height = 1;
        }
        return _safeTextCanvas;
    }

    function safeMeasureTextWidth(text) {
        if (!text) return 0;
        var canvas = getSafeCanvas();
        var ctx = canvas.getContext('2d');
        ctx.font = '28px GameFont, sans-serif';
        return ctx.measureText(text).width;
    }

    Window_ChoiceList.prototype.windowWidth = function() {
        var choices = $gameMessage.choices();
        if (!choices || choices.length === 0) return 96;
        var maxWidth = 0;
        for (var i = 0; i < choices.length; i++) {
            var w = safeMeasureTextWidth(choices[i]);
            if (w > maxWidth) maxWidth = w;
        }
        return Math.ceil(maxWidth) + this.padding * 2 + 24;
    };

    // 存储所有消息历史
    var _messageHistory = [];
    var _avgInterfaceVisible = true;
    var _inChoiceMode = false;
    var _isAutoRunning = false;
    var _autoRunTimer = 0;
    var _autoButtonVisible = false;

    var _selectedItems = [];
    var _cancelCount = 0;
    var _lastCancelTime = 0;

    // ---------- 消息记录 ----------
    function autoWrapText(window, text) {
        if (textWidthLimit <= 0 || !window || !window.contents) return text; // 不启用

        var spaceWidth = window.textWidth(' ') || 8;
        var baseIndentCount = Math.ceil(lineLeftMargin / spaceWidth);
        var baseIndentStr = '';
        for (var s = 0; s < baseIndentCount; s++) baseIndentStr += ' ';
        var baseIndentWidth = lineLeftMargin;

        var extraIndentStr = '';
        if (firstLineIndent > 0) {
            var extraCount = Math.ceil(firstLineIndent / spaceWidth);
            for (var s = 0; s < extraCount; s++) extraIndentStr += ' ';
        }

        var paragraphs = text.split('\n');
        var newLines = [];

        for (var i = 0; i < paragraphs.length; i++) {
            var segment = paragraphs[i];
            var prefix = baseIndentStr;
            var prefixWidth = lineLeftMargin;
            if (i === 0 && firstLineIndent > 0) {
                prefix += extraIndentStr;
                prefixWidth += firstLineIndent;
            }

            var currentLine = prefix;
            var currentWidth = prefixWidth;

            for (var j = 0; j < segment.length; j++) {
                var ch = segment[j];
                var chWidth = window.textWidth(ch);
                if (currentWidth + chWidth > textWidthLimit && currentLine.length > 0) {
                    newLines.push(currentLine);
                    currentLine = baseIndentStr;
                    currentWidth = lineLeftMargin;
                }
                currentLine += ch;
                currentWidth += chWidth;
            }
            if (currentLine.length > 0) newLines.push(currentLine);
        }
        return newLines.join('\n');
    }

    var _Window_Message_addText = Window_Message.prototype.addText;
    Window_Message.prototype.addText = function(text) {
        var processedText = autoWrapText(this, text);
        _Window_Message_addText.call(this, processedText);
        addToMessageHistory(processedText);
    };

    var _Window_Message_drawMessage = Window_Message.prototype.drawMessage;
    Window_Message.prototype.drawMessage = function() {
        _Window_Message_drawMessage.call(this);
        if (this._textState) {
            addToMessageHistory(this._textState.text);
        }
    };

    var _Game_Message_add = Game_Message.prototype.add;
    Game_Message.prototype.add = function(text) {
        if (textWidthLimit > 0 && SceneManager._scene && SceneManager._scene._messageWindow) {
            text = autoWrapText(SceneManager._scene._messageWindow, text);
        }
        _Game_Message_add.call(this, text);
        addToMessageHistory(text);
    };

    var _Window_ChoiceList_start = Window_ChoiceList.prototype.start;
    Window_ChoiceList.prototype.start = function() {
        _Window_ChoiceList_start.call(this);
        _inChoiceMode = true;
    };

    var _Window_ChoiceList_close = Window_ChoiceList.prototype.close;
    Window_ChoiceList.prototype.close = function() {
        _Window_ChoiceList_close.call(this);
        _inChoiceMode = false;
    };

    function hideAllAVGButtons() {
        if (SceneManager._scene && SceneManager._scene._saveButton) {
            SceneManager._scene._saveButton.hide();
            SceneManager._scene._loadButton.hide();
            SceneManager._scene._logButton.hide();
            SceneManager._scene._itemButton.hide();
            SceneManager._scene._autoButton && SceneManager._scene._autoButton.hide();
        }
    }

    function showAllAVGButtons() {
        if (SceneManager._scene && SceneManager._scene._saveButton && _avgInterfaceVisible) {
            SceneManager._scene._saveButton.show();
            SceneManager._scene._loadButton.show();
            SceneManager._scene._logButton.show();
            SceneManager._scene._itemButton.show();
            if (_autoButtonVisible && SceneManager._scene._autoButton) {
                SceneManager._scene._autoButton.show();
            }
        }
    }

    function refreshAutoButton() {
        if (SceneManager._scene && SceneManager._scene._autoButton) {
            if (_autoButtonVisible && _avgInterfaceVisible) {
                SceneManager._scene._autoButton.show();
                SceneManager._scene._autoButton.activate();
            } else {
                SceneManager._scene._autoButton.hide();
                SceneManager._scene._autoButton.deactivate();
            }
            SceneManager._scene._autoButton.refresh();
        }
    }

    function simulateMouseClick(x, y) {
        try {
            var canvas = document.querySelector('canvas');
            if (canvas) {
                var rect = canvas.getBoundingClientRect();
                var clientX = rect.left + x * (canvas.width / Graphics.width);
                var clientY = rect.top + y * (canvas.height / Graphics.height);
                canvas.dispatchEvent(new MouseEvent('mousedown', { clientX: clientX, clientY: clientY, bubbles: true }));
                setTimeout(function() {
                    canvas.dispatchEvent(new MouseEvent('mouseup', { clientX: clientX, clientY: clientY, bubbles: true }));
                    setTimeout(function() {
                        canvas.dispatchEvent(new MouseEvent('click', { clientX: clientX, clientY: clientY, bubbles: true }));
                    }, 50);
                }, 100);
                return true;
            }
        } catch (e) {}
        try {
            if (SceneManager._scene) {
                Input._currentState['ok'] = true;
                setTimeout(function() { Input._currentState['ok'] = false; }, 100);
                return true;
            }
        } catch (e) {}
        return false;
    }

    function addToMessageHistory(text) {
        if (!text || typeof text !== 'string') return;
        var cleanText = text.replace(/[\x00-\x09\x0B-\x1F\x7F-\x9F]/g, '');
        cleanText = cleanText.replace(/\x1b\[.*?[a-zA-Z]/g, '');
        cleanText = cleanText.replace(/\\[A-Z]+\\/g, '');
        cleanText = cleanText.replace(/\\[A-Z]+/g, '');
        if (cleanText.trim().length > 1 && !cleanText.startsWith('\\') && !cleanText.startsWith('\x1b')) {
            _messageHistory.push(cleanText);
            if (_messageHistory.length > 50) _messageHistory.shift();
        }
    }

    function parseSynthesisRecipe(item) {
        if (!item || !item.note) return null;
        var match = item.note.match(/<synthesis:\s*\[([\d,\s]+)\]>/i);
        if (match) {
            try {
                var ingredients = JSON.parse('[' + match[1] + ']');
                return { ingredients: ingredients, result: item.id, name: item.name };
            } catch (e) {}
        }
        return null;
    }

    function getAllRecipes() {
        var recipes = [];
        for (var i = 1; i < $dataItems.length; i++) {
            var item = $dataItems[i];
            if (item) {
                var recipe = parseSynthesisRecipe(item);
                if (recipe) recipes.push(recipe);
            }
        }
        return recipes;
    }

    function checkSynthesis() {
        var recipes = getAllRecipes();
        var selectedIds = _selectedItems.map(function(item) { return item.id; });
        selectedIds.sort(function(a, b) { return a - b; });
        for (var i = 0; i < recipes.length; i++) {
            var recipe = recipes[i];
            var ingredientIds = recipe.ingredients.slice();
            ingredientIds.sort(function(a, b) { return a - b; });
            if (selectedIds.length === ingredientIds.length) {
                var match = true;
                for (var j = 0; j < selectedIds.length; j++) {
                    if (selectedIds[j] !== ingredientIds[j]) { match = false; break; }
                }
                if (match) return recipe;
            }
        }
        return null;
    }

    // ---------- 日志查看器 ----------
    function Scene_LogViewer() { this.initialize.apply(this, arguments); }
    Scene_LogViewer.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_LogViewer.prototype.constructor = Scene_LogViewer;
    Scene_LogViewer.prototype.initialize = function() { Scene_MenuBase.prototype.initialize.call(this); };
    Scene_LogViewer.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.createLogWindow();
        this.createSystemExitButton();
    };
    Scene_LogViewer.prototype.createLogWindow = function() {
        var width = Graphics.boxWidth - 200;
        var height = Graphics.boxHeight - 200;
        var x = (Graphics.boxWidth - width) / 2;
        var y = (Graphics.boxHeight - height) / 2;
        this._logWindow = new Window_LogViewer(x, y, width, height);
        this.addWindow(this._logWindow);
    };
    Scene_LogViewer.prototype.update = function() {
        Scene_MenuBase.prototype.update.call(this);
        if (Input.isTriggered('cancel')) this.popScene();
    };
    Scene_LogViewer.prototype.popScene = function() { SoundManager.playCancel(); SceneManager.pop(); };

    function Window_LogViewer() { this.initialize.apply(this, arguments); }
    Window_LogViewer.prototype = Object.create(Window_Base.prototype);
    Window_LogViewer.prototype.constructor = Window_LogViewer;
    Window_LogViewer.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.opacity = logOpacity;
        this.refresh();
    };

    Window_LogViewer.prototype.standardFontSize = function() { return 18; };
    Window_LogViewer.prototype.lineHeight = function() { return 24; };

    Window_LogViewer.prototype.refresh = function() {
        if (this.contents) this.drawAllText();
    };

    Window_LogViewer.prototype.splitTextLines = function(text, maxWidth) {
        if (!text) return [];
        var lines = [];
        var currentLine = '';
        var currentWidth = 0;
        for (var i = 0; i < text.length; i++) {
            var ch = text[i];
            if (ch === '\n') {
                lines.push(currentLine);
                currentLine = '';
                currentWidth = 0;
                continue;
            }
            var w = this.textWidth(ch);
            if (currentWidth + w > maxWidth && currentLine.length > 0) {
                lines.push(currentLine);
                currentLine = ch;
                currentWidth = w;
            } else {
                currentLine += ch;
                currentWidth += w;
            }
        }
        if (currentLine.length > 0) lines.push(currentLine);
        return lines;
    };

    Window_LogViewer.prototype.drawAllText = function() {
        if (!this.contents) return;
        this.resetFontSettings();
        var padding = this.textPadding();
        var contentWidth = this.contents.width - padding * 2;
        var lineHeight = this.lineHeight();

        this.contents.fontSize = 22;
        this.changeTextColor(this.normalColor());
        this.drawText(logTitle, 0, padding, this.contents.width, 'center');
        this.resetFontSettings();

        var lineY = padding + lineHeight;
        this.contents.fillRect(padding, lineY, contentWidth, 2, this.textColor(0));

        if (_messageHistory.length === 0) {
            this.changeTextColor(this.normalColor());
            this.drawText(emptyLogText, 0, lineY + 24, this.contents.width, 'center');
            return;
        }

        var recentMessages = _messageHistory.slice(-10);
        var maxTextWidth = contentWidth - 10;
        var y = lineY + 20;

        for (var i = 0; i < recentMessages.length; i++) {
            var message = recentMessages[i];
            var lines = this.splitTextLines(message, maxTextWidth);
            for (var j = 0; j < lines.length; j++) {
                if (y + lineHeight > this.contents.height - padding) break;
                this.changeTextColor(this.normalColor());
                this.drawText(lines[j], 0, y, this.contents.width, 'center');
                y += lineHeight;
            }

            if (i < recentMessages.length - 1 && y + 8 <= this.contents.height - padding) {
                y += 4;
                var lineWidth = Math.floor(contentWidth * 0.6);
                var lineX = padding + (contentWidth - lineWidth) / 2;
                this.contents.fillRect(lineX, y, lineWidth, 1, this.textColor(6));
                y += 4;
            } else {
                y += 4;
            }

            if (y > this.contents.height - padding) break;
        }
    };

    // ---------- AVG 按钮 ----------
    function Window_AVGButton() { this.initialize.apply(this, arguments); }
    Window_AVGButton.prototype = Object.create(Window_Base.prototype);
    Window_AVGButton.prototype.constructor = Window_AVGButton;
    Window_AVGButton.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.opacity = buttonOpacity;
        this._allowInChoice = true;
        this.refresh();
        this.deactivate();
    };
    Window_AVGButton.prototype.standardFontSize = function() { return 28; };
    Window_AVGButton.prototype.drawButton = function(symbol) {
        if (this.contents) {
            this.contents.clear();
            this.resetFontSettings();
            this.changeTextColor(this.normalColor());
            this.drawText(symbol, 0, 0, this.width, this.height, 'center');
        }
    };
    Window_AVGButton.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        if (this.isOpen() && this.active) {
            if (this.isTouched()) this.processTouch();
        }
    };
    Window_AVGButton.prototype.isTouched = function() {
        return (TouchInput.isTriggered() || Input.isTriggered('ok')) && this.isInside();
    };
    Window_AVGButton.prototype.isInside = function() {
        var x = TouchInput.x - this.x;
        var y = TouchInput.y - this.y;
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    };

    function Window_SaveButton() { this.initialize.apply(this, arguments); }
    Window_SaveButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_SaveButton.prototype.initialize = function(x, y, width, height) {
        Window_AVGButton.prototype.initialize.call(this, x, y, width, height);
    };
    Window_SaveButton.prototype.refresh = function() { this.drawButton("✎"); };
    Window_SaveButton.prototype.processTouch = function() { SoundManager.playOk(); SceneManager.push(Scene_Save); };

    function Window_LoadButton() { this.initialize.apply(this, arguments); }
    Window_LoadButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_LoadButton.prototype.initialize = function(x, y, width, height) { Window_AVGButton.prototype.initialize.call(this, x, y, width, height); };
    Window_LoadButton.prototype.refresh = function() { this.drawButton("▤"); };
    Window_LoadButton.prototype.processTouch = function() { SoundManager.playOk(); SceneManager.push(Scene_Load); };

    function Window_LogButton() { this.initialize.apply(this, arguments); }
    Window_LogButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_LogButton.prototype.initialize = function(x, y, width, height) { Window_AVGButton.prototype.initialize.call(this, x, y, width, height); };
    Window_LogButton.prototype.refresh = function() { this.drawButton("☰"); };
    Window_LogButton.prototype.processTouch = function() { SoundManager.playOk(); SceneManager.push(Scene_LogViewer); };

    function Window_ItemButton() { this.initialize.apply(this, arguments); }
    Window_ItemButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_ItemButton.prototype.initialize = function(x, y, width, height) { Window_AVGButton.prototype.initialize.call(this, x, y, width, height); };
    Window_ItemButton.prototype.refresh = function() { this.drawButton("✉"); };
    Window_ItemButton.prototype.processTouch = function() { SoundManager.playOk(); SceneManager.push(Scene_Synthesis); };

    function Window_AutoButton() { this.initialize.apply(this, arguments); }
    Window_AutoButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_AutoButton.prototype.initialize = function(x, y, width, height) { Window_AVGButton.prototype.initialize.call(this, x, y, width, height); };
    Window_AutoButton.prototype.refresh = function() { this.drawButton(_isAutoRunning ? "❚❚" : "▶"); };
    Window_AutoButton.prototype.processTouch = function() {
        SoundManager.playOk();
        if (_isAutoRunning) this.stopAutoRun();
        else this.startAutoRun();
        this.refresh();
    };
    Window_AutoButton.prototype.startAutoRun = function() { _isAutoRunning = true; _autoRunTimer = 0; this.refresh(); };
    Window_AutoButton.prototype.stopAutoRun = function() { _isAutoRunning = false; this.refresh(); };

    // ---------- 系统退出按钮 ----------
    function Window_SystemExitButton() { this.initialize.apply(this, arguments); }
    Window_SystemExitButton.prototype = Object.create(Window_AVGButton.prototype);
    Window_SystemExitButton.prototype.constructor = Window_SystemExitButton;
    Window_SystemExitButton.prototype.initialize = function(x, y, width, height) {
        Window_AVGButton.prototype.initialize.call(this, x, y, width, height);
    };
    Window_SystemExitButton.prototype.refresh = function() { this.drawButton("↙"); };
    Window_SystemExitButton.prototype.processTouch = function() {
        SoundManager.playCancel();
        _selectedItems = [];
        SceneManager.pop();
    };

    Scene_Base.prototype.createSystemExitButton = function() {
        var bw = 70;
        var bh = 70;
        var x = Graphics.boxWidth - bw - 20;
        var y = 20;
        this._systemExitButton = new Window_SystemExitButton(x, y, bw, bh);
        this.addWindow(this._systemExitButton);
        this._systemExitButton.show();
        this._systemExitButton.activate();
    };

    // ---------- 合成系统 ----------
    function Scene_Synthesis() { this.initialize.apply(this, arguments); }
    Scene_Synthesis.prototype = Object.create(Scene_MenuBase.prototype);
    Scene_Synthesis.prototype.initialize = function() { Scene_MenuBase.prototype.initialize.call(this); };
    Scene_Synthesis.prototype.create = function() {
        Scene_MenuBase.prototype.create.call(this);
        this.createWindows();
        this.createSystemExitButton();
        this.refreshAll();
    };
    Scene_Synthesis.prototype.createWindows = function() {
        var boxWidth = Graphics.boxWidth;
        var boxHeight = Graphics.boxHeight;
        var itemWidth = boxWidth - 320;
        var itemHeight = Math.floor(boxHeight * 0.5);
        this._itemWindow = new Window_SynthesisItemList(20, 20, itemWidth, itemHeight);
        this._itemWindow.setHandler('ok', this.onItemOk.bind(this));
        this._itemWindow.setHandler('cancel', this.onItemCancel.bind(this));
        this.addWindow(this._itemWindow);
        this._selectedWindow = new Window_SelectedItems(boxWidth - 300, 20, 280, itemHeight);
        this.addWindow(this._selectedWindow);
        this._helpWindow = new Window_ItemHelp(20, itemHeight + 40, boxWidth - 40, boxHeight - itemHeight - 60);
        this.addWindow(this._helpWindow);
        this._itemWindow.activate();
    };
    Scene_Synthesis.prototype.refreshAll = function() { this._itemWindow.refresh(); this._selectedWindow.refresh(); this.checkAutoSynthesis(); };
    Scene_Synthesis.prototype.onItemOk = function() { var item = this._itemWindow.item(); if (item) this.selectItem(item); };
    Scene_Synthesis.prototype.onItemCancel = function() { this.processCancel(); };
    Scene_Synthesis.prototype.selectItem = function(item) {
        var index = _selectedItems.findIndex(function(s) { return s.id === item.id; });
        if (index >= 0) _selectedItems.splice(index, 1);
        else _selectedItems.push(item);
        this._helpWindow.setItem(item);
        this._itemWindow.refresh();
        this._selectedWindow.refresh();
        this.checkAutoSynthesis();
        SoundManager.playOk();
    };
    Scene_Synthesis.prototype.checkAutoSynthesis = function() {
        var recipe = checkSynthesis();
        if (recipe) this.performSynthesis(recipe);
        else if (_selectedItems.length > 0) this._helpWindow.setText("继续选择物品进行合成");
        else this._helpWindow.setText("选择物品进行合成");
    };
    Scene_Synthesis.prototype.update = function() {
        Scene_MenuBase.prototype.update.call(this);
        if (Input.isTriggered('cancel')) this.processCancel();
        var item = this._itemWindow.item();
        if (item && this._helpWindow._item !== item) {
            this._helpWindow.setItem(item);
        }
    };
    Scene_Synthesis.prototype.processCancel = function() {
        if (_selectedItems.length > 0) {
            _selectedItems = [];
            this._helpWindow.setText("选择已清空，再次取消退出合成");
            this._itemWindow.refresh();
            this._selectedWindow.refresh();
            SoundManager.playCancel();
        } else {
            this.popScene();
        }
    };
    Scene_Synthesis.prototype.performSynthesis = function(recipe) {
        var resultItem = $dataItems[recipe.result];
        if ($gameParty.numItems(resultItem) > 0) {
            this._helpWindow.setText("你已经获得过此信息。");
            SoundManager.playBuzzer();
            return;
        }
        for (var i = 0; i < recipe.ingredients.length; i++) {
            var item = $dataItems[recipe.ingredients[i]];
            if ($gameParty.numItems(item) <= 0) {
                this._helpWindow.setText("缺少合成材料: " + item.name);
                SoundManager.playBuzzer();
                return;
            }
        }
        for (var i = 0; i < recipe.ingredients.length; i++) {
            var item = $dataItems[recipe.ingredients[i]];
            if (item.consumable) $gameParty.loseItem(item, 1);
        }
        $gameParty.gainItem(resultItem, 1);
        _selectedItems = [];
        this.refreshAll();
        SoundManager.playEquip();
        this._helpWindow.setText("成功！获得了 " + resultItem.name + "！");
    };
    Scene_Synthesis.prototype.popScene = function() { SoundManager.playCancel(); _selectedItems = []; SceneManager.pop(); };

    // ================== 合成物品列表窗口（使用系统方法绘制） ==================
    function Window_SynthesisItemList() { this.initialize.apply(this, arguments); }
    Window_SynthesisItemList.prototype = Object.create(Window_Selectable.prototype);
    Window_SynthesisItemList.prototype.constructor = Window_SynthesisItemList;
    Window_SynthesisItemList.prototype.initialize = function(x, y, width, height) {
        Window_Selectable.prototype.initialize.call(this, x, y, width, height);
        this.refresh();
        this.select(0);
        this.activate();
    };
    Window_SynthesisItemList.prototype.maxItems = function() { return this._data ? this._data.length : 0; };
    Window_SynthesisItemList.prototype.item = function() { return this._data && this.index() >= 0 ? this._data[this.index()] : null; };
    Window_SynthesisItemList.prototype.makeItemList = function() {
        this._data = [];
        for (var i = 1; i < $dataItems.length; i++) {
            var item = $dataItems[i];
            if (item && $gameParty.numItems(item) > 0) this._data.push(item);
        }
    };
    Window_SynthesisItemList.prototype.standardFontSize = function() {
        return 22;
    };
    Window_SynthesisItemList.prototype.refresh = function() {
        this.makeItemList();
        this.createContents();
        if (this.contents) {
            this.contents.fontSize = this.standardFontSize();
        }
        this.drawAllItems();
    };
    Window_SynthesisItemList.prototype.drawItem = function(index) {
        var item = this._data[index];
        if (item) {
            var rect = this.itemRectForText(index);
            var isSelected = _selectedItems.some(function(s) { return s.id === item.id; });
            this.changePaintOpacity(true);
            if (isSelected) {
                this.changeTextColor(this.textColor(10));
            } else {
                this.changeTextColor(this.normalColor());
            }
            this.drawItemName(item, rect.x, rect.y, rect.width - 60);
            this.changeTextColor(this.normalColor());
            this.drawText('×' + $gameParty.numItems(item), rect.x + rect.width - 60, rect.y, 40, 'right');
        }
    };
    Window_SynthesisItemList.prototype.processOk = function() { this.playOkSound(); this.updateInputData(); this.callOkHandler(); };
    Window_SynthesisItemList.prototype.playOkSound = function() { SoundManager.playOk(); };
    Window_SynthesisItemList.prototype.processCancel = function() { this.playCancelSound(); this.updateInputData(); this.callCancelHandler(); };
    Window_SynthesisItemList.prototype.playCancelSound = function() { SoundManager.playCancel(); };

    // ================== 已选择物品窗口 ==================
    function Window_SelectedItems() { this.initialize.apply(this, arguments); }
    Window_SelectedItems.prototype = Object.create(Window_Base.prototype);
    Window_SelectedItems.prototype.constructor = Window_SelectedItems;
    Window_SelectedItems.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.refresh();
    };
    Window_SelectedItems.prototype.standardFontSize = function() { return 18; };
    Window_SelectedItems.prototype.refresh = function() {
        if (!this.contents) return;
        this.contents.clear();
        this.contents.fontSize = this.standardFontSize();
        this.changeTextColor(this.normalColor());
        this.drawText("已选择物品", 0, 10, this.contents.width, 'center');
        this.contents.fillRect(10, 40, this.contents.width - 20, 2, this.textColor(0));
        if (_selectedItems.length === 0) {
            this.changeTextColor(this.systemColor());
            this.drawText("无选择物品", 0, 50, this.contents.width, 'center');
            return;
        }
        var y = 50;
        for (var i = 0; i < _selectedItems.length; i++) {
            this.drawItemName(_selectedItems[i], 20, y, this.contents.width - 40);
            y += this.lineHeight();
        }
    };

    // ================== 物品帮助窗口（支持鼠标拖拽滚动） ==================
    function Window_ItemHelp() { this.initialize.apply(this, arguments); }
    Window_ItemHelp.prototype = Object.create(Window_Base.prototype);
    Window_ItemHelp.prototype.constructor = Window_ItemHelp;
    Window_ItemHelp.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this._item = null;
        this._text = "选择物品查看详情";
        this._wrappedLines = [];
        this._scrollOffset = 0;
        this._maxVisibleLines = 0;
        this._totalLines = 0;
        this._needsScroll = false;
        // 新增拖拽相关变量
        this._dragStartY = null;
        this._dragStartOffset = 0;
        this.refresh();
        this.activate();
    };
    Window_ItemHelp.prototype.lineHeight = function() { return this.standardFontSize() + 12; };
    Window_ItemHelp.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        this.updateMouseDragScroll();        // 新增：处理鼠标拖拽滚动
        if (this._needsScroll && TouchInput.wheelY !== 0) {
            this.scroll(TouchInput.wheelY > 0 ? 1 : -1);
            TouchInput.wheelY = 0;
        }
        if (this.active) {
            if (Input.isRepeated('down')) this.scroll(1);
            else if (Input.isRepeated('up')) this.scroll(-1);
        }
    };
    // 判断鼠标是否在窗口内
    Window_ItemHelp.prototype.isMouseInside = function() {
        var x = TouchInput.x;
        var y = TouchInput.y;
        return x >= this.x && x < this.x + this.width && y >= this.y && y < this.y + this.height;
    };
    // 鼠标拖拽滚动处理
    Window_ItemHelp.prototype.updateMouseDragScroll = function() {
        if (TouchInput.isPressed()) {
            if (this.isMouseInside()) {
                if (this._dragStartY === null) {
                    this._dragStartY = TouchInput.y;
                    this._dragStartOffset = this._scrollOffset;
                } else {
                    var dy = TouchInput.y - this._dragStartY;
                    // 将垂直位移换算成行数（向上拖动为负，即显示更上面的内容）
                    var deltaLines = Math.floor(dy / this.lineHeight());
                    var newOffset = this._dragStartOffset - deltaLines; // 注意方向：向上拖动应减小offset，向下拖动应增大offset
                    // 限制范围
                    var maxOffset = Math.max(0, this._totalLines - this._maxVisibleLines);
                    newOffset = Math.max(0, Math.min(newOffset, maxOffset));
                    if (newOffset !== this._scrollOffset) {
                        this._scrollOffset = newOffset;
                        this.refresh();
                    }
                }
            }
        } else {
            // 松开鼠标后复位
            this._dragStartY = null;
        }
    };
    Window_ItemHelp.prototype.scroll = function(d) {
        var maxOffset = Math.max(0, this._totalLines - this._maxVisibleLines);
        this._scrollOffset = Math.max(0, Math.min(this._scrollOffset + d, maxOffset));
        this.refresh();
    };
    Window_ItemHelp.prototype.wrapTextByCharWidth = function(text) {
        if (!text) return [];
        var lines = [];
        var currentLine = '';
        var currentWidth = 0;
        var maxWidth = 80;
        for (var i = 0; i < text.length; i++) {
            var ch = text[i];
            if (ch === '\n') {
                if (currentLine.length > 0) lines.push(currentLine);
                currentLine = '';
                currentWidth = 0;
                continue;
            }
            var chWidth = (ch.match(/[\u4e00-\u9fa5]/)) ? 2 : 1;
            if (currentWidth + chWidth > maxWidth) {
                lines.push(currentLine);
                currentLine = ch;
                currentWidth = chWidth;
            } else {
                currentLine += ch;
                currentWidth += chWidth;
            }
        }
        if (currentLine.length > 0) lines.push(currentLine);
        return lines;
    };
    Window_ItemHelp.prototype.setItem = function(item) {
        if (this._item !== item) {
            this._item = item;
            this._text = item ? (item.description || "暂无描述").replace(/\\n/g, '\n') : "选择物品查看详情";
            this._scrollOffset = 0;
            this._dragStartY = null;
            this.refresh();
        }
    };
    Window_ItemHelp.prototype.setText = function(text) {
        this._text = text;
        this._scrollOffset = 0;
        this._dragStartY = null;
        this.refresh();
    };
    Window_ItemHelp.prototype.refresh = function() {
        if (!this.contents) return;
        this.contents.clear();
        this._wrappedLines = this.wrapTextByCharWidth(this._text);
        this._totalLines = this._wrappedLines.length;
        var lh = this.lineHeight();
        var contentHeight = this.height - this.standardPadding() * 2;
        this._maxVisibleLines = Math.floor(contentHeight / lh);
        this._needsScroll = (this._totalLines > this._maxVisibleLines);
        var maxOffset = Math.max(0, this._totalLines - this._maxVisibleLines);
        if (this._scrollOffset > maxOffset) this._scrollOffset = maxOffset;
        var y = this.textPadding();
        for (var i = this._scrollOffset; i < Math.min(this._scrollOffset + this._maxVisibleLines, this._totalLines); i++) {
            this.drawText(this._wrappedLines[i], this.textPadding(), y, this.contents.width - this.textPadding() * 2);
            y += lh;
        }
        // 如果可滚动，显示提示箭头（可选）
        if (this._needsScroll) {
            this.drawText('▼', this.contents.width - this.textPadding() - 20, this.contents.height - this.textPadding() - 20, 20, 'right');
        }
    };

    // ---------- Scene_Map 集成 ----------
    var _Scene_Map_createAllWindows = Scene_Map.prototype.createAllWindows;
    Scene_Map.prototype.createAllWindows = function() {
        _Scene_Map_createAllWindows.call(this);
        this.createAVGWindows();
    };
    Scene_Map.prototype.createAVGWindows = function() {
        var bw = 70, bh = 70, sp = 15;
        var sx = Graphics.boxWidth - bw - 20, sy = 20;
        this._saveButton = new Window_SaveButton(sx, sy, bw, bh); this.addWindow(this._saveButton);
        this._loadButton = new Window_LoadButton(sx, sy + bh + sp, bw, bh); this.addWindow(this._loadButton);
        this._logButton = new Window_LogButton(sx, sy + (bh + sp) * 2, bw, bh); this.addWindow(this._logButton);
        this._itemButton = new Window_ItemButton(sx, sy + (bh + sp) * 3, bw, bh); this.addWindow(this._itemButton);
        this._autoButton = new Window_AutoButton(sx, sy + (bh + sp) * 4, bw, bh); this.addWindow(this._autoButton);
        if (_autoButtonVisible && _avgInterfaceVisible) this._autoButton.show(); else this._autoButton.hide();
        setTimeout(function() {
            this._saveButton.activate();
            this._loadButton.activate();
            this._logButton.activate();
            this._itemButton.activate();
            if (_autoButtonVisible && _avgInterfaceVisible) this._autoButton.activate();
        }.bind(this), 100);
    };

    var _Scene_Map_update = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        _Scene_Map_update.call(this);
        if (_isAutoRunning && !_inChoiceMode) {
            _autoRunTimer++;
            if (_autoRunTimer >= autoRunSpeed) { _autoRunTimer = 0; simulateMouseClick(clickX, clickY); }
        }
    };

    // ---------- 存档/读档系统退出按钮 ----------
    var _Scene_Save_create = Scene_Save.prototype.create;
    Scene_Save.prototype.create = function() {
        _Scene_Save_create.call(this);
        this.createSystemExitButton();
    };

    var _Scene_Load_create = Scene_Load.prototype.create;
    Scene_Load.prototype.create = function() {
        _Scene_Load_create.call(this);
        this.createSystemExitButton();
    };

    // ---------- 插件命令 ----------
    var _Game_Interpreter_pluginCommand = Game_Interpreter.prototype.pluginCommand;
    Game_Interpreter.prototype.pluginCommand = function(command, args) {
        _Game_Interpreter_pluginCommand.call(this, command, args);
        if (command === 'AVGShowInterface') {
            _avgInterfaceVisible = true;
            showAllAVGButtons();
            refreshAutoButton();
        } else if (command === 'AVGHideInterface') {
            _avgInterfaceVisible = false;
            hideAllAVGButtons();
            refreshAutoButton();
        } else if (command === 'AVGClearLog') {
            _messageHistory = [];
        } else if (command === 'AVGClearSelection') {
            _selectedItems = [];
        } else if (command === 'AVGShowAutoButton') {
            _autoButtonVisible = true;
            refreshAutoButton();
        } else if (command === 'AVGHideAutoButton') {
            _autoButtonVisible = false;
            if (_isAutoRunning) _isAutoRunning = false;
            refreshAutoButton();
        }
    };

    // ---------- 脸图独立偏移 ----------
    var _Window_Message_drawMessageFace = Window_Message.prototype.drawMessageFace;
    Window_Message.prototype.drawMessageFace = function() {
        var faceName = $gameMessage.faceName();
        if (faceName) {
            var x = faceOffsetX;
            var y = faceOffsetY;
            var width = ImageManager.faceWidth;
            var height = ImageManager.faceHeight;
            this.drawFace(faceName, $gameMessage.faceIndex(), x, y, width, height);
        }
    };

    // ---------- 安全字体重置 ----------
    var _Window_Base_initialize = Window_Base.prototype.initialize;
    Window_Base.prototype.initialize = function(x, y, width, height) {
        _Window_Base_initialize.call(this, x, y, width, height);
        this.resetFontSettings();
    };

    Window_Base.prototype.resetFontSettings = function() {
        if (this._contentsSprite && this._contentsSprite.bitmap) {
            this.contents.fontSize = this.standardFontSize();
            this.contents.fontFace = this.standardFontFace();
            this.resetTextColor();
        }
    };

    // ---------- 全局禁止右键/ESC打开菜单 ----------
    Scene_Map.prototype.isMenuEnabled = function() { return false; };

    // ---------- 存档按钮状态维护 ----------
    var _DataManager_makeSaveContents = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        var contents = _DataManager_makeSaveContents.call(this);
        if (SceneManager._scene && SceneManager._scene._saveButton) {
            SceneManager._scene._saveButton.deactivate();
            SceneManager._scene._loadButton.deactivate();
            SceneManager._scene._logButton.deactivate();
            SceneManager._scene._itemButton.deactivate();
            SceneManager._scene._autoButton && SceneManager._scene._autoButton.deactivate();
        }
        return contents;
    };
    var _DataManager_saveGame = DataManager.saveGame;
    DataManager.saveGame = function(savefileId) {
        var result = _DataManager_saveGame.call(this, savefileId);
        setTimeout(function() {
            if (SceneManager._scene && SceneManager._scene._saveButton && _avgInterfaceVisible) {
                SceneManager._scene._saveButton.activate();
                SceneManager._scene._loadButton.activate();
                SceneManager._scene._logButton.activate();
                SceneManager._scene._itemButton.activate();
                if (_autoButtonVisible) SceneManager._scene._autoButton && SceneManager._scene._autoButton.activate();
            }
        }, 500);
        return result;
    };

    console.log("AVG模式系统插件已加载 - 带系统退出按钮 + 鼠标拖拽翻阅版");
})();