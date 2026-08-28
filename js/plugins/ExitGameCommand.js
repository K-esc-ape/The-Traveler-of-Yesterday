//=============================================================================
// TitleExitCommand.js
//=============================================================================

/*:
 * @plugindesc 标题画面添加退出游戏命令（直接退出，无确认）
 * @author 虚构
 * 
 * @param exittext
 * @desc 命令的名称
 * @default 退出游戏
 *
 * @help
 * 在标题画面的命令列表中添加“退出游戏”选项。
 * 点击后直接退出游戏。
 */

(function() {
    var parameters = PluginManager.parameters('TitleExitCommand');
    var exitText = String(parameters['exittext'] || '◆◆退出游戏');

    // 在标题命令窗口中添加命令
    var _Window_TitleCommand_makeCommandList = Window_TitleCommand.prototype.makeCommandList;
    Window_TitleCommand.prototype.makeCommandList = function() {
        _Window_TitleCommand_makeCommandList.call(this);
        this.addCommand(exitText, 'exitGame');
    };

    // 注册命令处理
    var _Scene_Title_createCommandWindow = Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow = function() {
        _Scene_Title_createCommandWindow.call(this);
        this._commandWindow.setHandler('exitGame', this.commandExitGame.bind(this));
    };

    // 直接退出
    Scene_Title.prototype.commandExitGame = function() {
        SoundManager.playOk();
        SceneManager.exit();
    };
})();