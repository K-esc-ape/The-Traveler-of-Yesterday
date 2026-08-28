/*:
 * @plugindesc [存档文本预览优化] - 读档/存档界面统一显示“当时剧情进度”
 * @author 虚构
 * @help
 * 在存档与读档场景中显示最近4条对话记录。
 * - 读档时：显示选中存档中保存的对话。
 * - 存档时：若选中已有存档，显示该存档的对话；若为空档，显示当前游戏对话。
 * 文本居中，字体大小20，行高32，位于屏幕底部。
 */

(function() {
    
    var _maxTexts = 4;
    
    // 初始化存档文本列表
    var _Game_System_initialize = Game_System.prototype.initialize;
    Game_System.prototype.initialize = function() {
        _Game_System_initialize.call(this);
        this._saveTextList = [];
    };
    
    // 捕获所有对话，最多保留最近4条（去重）
    var _Game_Message_add = Game_Message.prototype.add;
    Game_Message.prototype.add = function(text) {
        _Game_Message_add.call(this, text);
        if (text && text.length > 0 && $gameSystem) {
            if (!$gameSystem._saveTextList) {
                $gameSystem._saveTextList = [];
            }
            var list = $gameSystem._saveTextList;
            // 如果文本已存在，移到末尾；否则添加新文本
            var index = list.indexOf(text);
            if (index >= 0) {
                list.splice(index, 1);
            }
            list.push(text);
            while (list.length > _maxTexts) {
                list.shift();
            }
        }
    };
    
    // 将当前文本列表保存到存档信息中
    var _DataManager_makeSavefileInfo = DataManager.makeSavefileInfo;
    DataManager.makeSavefileInfo = function() {
        var info = _DataManager_makeSavefileInfo.call(this);
        if ($gameSystem && $gameSystem._saveTextList) {
            info.saveTextList = $gameSystem._saveTextList.slice(0);
        }
        return info;
    };
    
    // -------------------------
    // 预览窗口（字体20，居中，底部）
    // -------------------------
    function Window_SavePreview() {
        this.initialize.apply(this, arguments);
    }
    Window_SavePreview.prototype = Object.create(Window_Base.prototype);
    Window_SavePreview.prototype.constructor = Window_SavePreview;
    
    Window_SavePreview.prototype.initialize = function(x, y, w, h) {
        Window_Base.prototype.initialize.call(this, x, y, w, h);
        this._texts = [];
        this.padding = 12;
        this.backOpacity = 220;
        this.opacity = 255;
    };
    
    Window_SavePreview.prototype.setTexts = function(texts) {
        this._texts = texts || [];
        this.refresh();
    };
    
    Window_SavePreview.prototype.refresh = function() {
        this.contents.clear();
        var padding = 16;      // 局部绘制内边距
        var startY = 10;
        var lineHeight = 32;
        
        this.resetFontSettings();
        this.contents.fontSize = 22;
        this.drawText('当时剧情进度', 0, startY, this.contentsWidth() - padding * 2, 'center');
        
        this.resetFontSettings();
        this.contents.fontSize = 20;
        
        for (var i = 0; i < this._texts.length; i++) {
            var y = startY + 38 + i * lineHeight;
            var text = this._texts[i];
            this.drawText(text, 0, y, this.contentsWidth() - padding * 2, 'center');
        }
    };
    
    // -------------------------
    // 场景扩展
    // -------------------------
    // --- 创建预览窗口（两个场景共用）---
    function createSavePreviewWindow(scene) {
        var lineHeight = 32;
        var padding = 28;
        var w = 1280;
        var h = padding * 2 + 38 + lineHeight * 4;
        var x = 0;
        var y = 720 - h - 1;
        scene._savePreview = new Window_SavePreview(x, y, w, h);
        scene.addWindow(scene._savePreview);
    }

    var _Scene_Load_create = Scene_Load.prototype.create;
    Scene_Load.prototype.create = function() {
        _Scene_Load_create.call(this);
        createSavePreviewWindow(this);
    };

    var _Scene_Save_create = Scene_Save.prototype.create;
    Scene_Save.prototype.create = function() {
        _Scene_Save_create.call(this);
        createSavePreviewWindow(this);
    };

    // --- 更新预览内容 ---
    function updatePreview(scene) {
        if (!scene._savePreview || !scene._listWindow || scene._listWindow.index === undefined) return;
        var saveId = scene.savefileId();

        // 优先从当前选中的存档位读取信息
        var texts = [];
        try {
            var info = DataManager.loadSavefileInfo(saveId);
            // 如果存档信息中包含对话列表且非空，则使用它
            if (info && info.saveTextList && info.saveTextList.length > 0) {
                texts = info.saveTextList;
            }
        } catch (e) {
            // 忽略读取错误（例如空文件或损坏）
        }

        // 若存档位没有有效数据，则使用当前游戏的对话列表
        if (texts.length === 0 && $gameSystem && $gameSystem._saveTextList) {
            texts = $gameSystem._saveTextList;
        }

        scene._savePreview.setTexts(texts);
    }

    var _Scene_Load_update = Scene_Load.prototype.update;
    Scene_Load.prototype.update = function() {
        _Scene_Load_update.call(this);
        updatePreview(this);
    };

    var _Scene_Save_update = Scene_Save.prototype.update;
    Scene_Save.prototype.update = function() {
        _Scene_Save_update.call(this);
        updatePreview(this);
    };

})();