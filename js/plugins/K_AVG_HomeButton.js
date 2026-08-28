/*:
 * @plugindesc 存档/读档界面右上角返回标题按钮（终极点击修复版）
 * @author 虚构
 * @help
 * 在存档、读档场景的右上角添加一个按钮，点击直接返回标题画面。
 * 按钮字符为 ▣ ，采用场景级触摸拦截，确保100%触发。
 */

(function() {
    var buttonWidth = 70;
    var buttonHeight = 70;
    var buttonOpacity = 200;
    var buttonMargin = 20;
    var buttonSpacing = 15;

    // ========== 安全字体重设 ==========
    var _Window_Base_initialize = Window_Base.prototype.initialize;
    if (!Window_Base.prototype._safeResetFontSettings) {
        Window_Base.prototype._safeResetFontSettings = function() {
            if (this._contentsSprite && this._contentsSprite.bitmap) {
                this.contents.fontSize = this.standardFontSize();
                this.contents.fontFace = this.standardFontFace();
                this.resetTextColor();
            }
        };
        Window_Base.prototype.resetFontSettings = Window_Base.prototype._safeResetFontSettings;
        Window_Base.prototype.initialize = function(x, y, width, height) {
            _Window_Base_initialize.call(this, x, y, width, height);
            this.resetFontSettings();
        };
    }

    // ========== 按钮窗口（不参与焦点，仅用于显示） ==========
    function Window_ReturnTitleButton() {
        this.initialize.apply(this, arguments);
    }
    Window_ReturnTitleButton.prototype = Object.create(Window_Base.prototype);
    Window_ReturnTitleButton.prototype.constructor = Window_ReturnTitleButton;

    Window_ReturnTitleButton.prototype.initialize = function(x, y) {
        Window_Base.prototype.initialize.call(this, x, y, buttonWidth, buttonHeight);
        this.opacity = buttonOpacity;
        this.refresh();
        // 不激活，避免干扰键盘操作
        this.deactivate();
    };

    Window_ReturnTitleButton.prototype.standardFontSize = function() { return 28; };

    Window_ReturnTitleButton.prototype.drawButton = function(symbol) {
        if (this.contents) {
            this.contents.clear();
            this.resetFontSettings();
            this.changeTextColor(this.normalColor());
            this.drawText(symbol, 0, 0, this.width, this.height, 'center');
        }
    };

    Window_ReturnTitleButton.prototype.refresh = function() {
        this.drawButton('▣');
    };

    Window_ReturnTitleButton.prototype.isInside = function() {
        var x = TouchInput.x - this.x;
        var y = TouchInput.y - this.y;
        return x >= 0 && y >= 0 && x < this.width && y < this.height;
    };

    Window_ReturnTitleButton.prototype.processTouch = function() {
        SoundManager.playOk();
        if (typeof Scene_Title !== 'undefined') {
            SceneManager.goto(Scene_Title);
        } else {
            SceneManager.goto(Scene_Boot);
        }
    };

    // ========== 场景级拦截：确保按钮点击最优先 ==========
    function injectButton(scene) {
        var x = Graphics.boxWidth - buttonWidth - buttonMargin;
        var y = buttonMargin + buttonHeight + buttonSpacing;
        var button = new Window_ReturnTitleButton(x, y);
        scene._returnButton = button;
        scene.addWindow(button);
    }

    function checkButtonClick(scene) {
        if (!scene._returnButton) return false;
        if (!TouchInput.isTriggered()) return false;
        if (!scene._returnButton.isInside()) return false;

        // 按钮被点击，执行返回并清除触摸事件，防止其他窗口响应
        scene._returnButton.processTouch();
        // 立刻结束当前触摸事件（模拟 TouchInput.clear 的效果）
        TouchInput._events = {};
        return true;
    }

    // -------- Scene_Save --------
    var _Scene_Save_create = Scene_Save.prototype.create;
    Scene_Save.prototype.create = function() {
        _Scene_Save_create.call(this);
        injectButton(this);
    };

    var _Scene_Save_update = Scene_Save.prototype.update;
    Scene_Save.prototype.update = function() {
        // 优先级最高：先看是否点击了返回按钮
        if (checkButtonClick(this)) return;
        _Scene_Save_update.call(this);
    };

    // -------- Scene_Load --------
    var _Scene_Load_create = Scene_Load.prototype.create;
    Scene_Load.prototype.create = function() {
        _Scene_Load_create.call(this);
        injectButton(this);
    };

    var _Scene_Load_update = Scene_Load.prototype.update;
    Scene_Load.prototype.update = function() {
        if (checkButtonClick(this)) return;
        _Scene_Load_update.call(this);
    };

})();