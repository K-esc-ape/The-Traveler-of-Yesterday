//=============================================================================
// K_SaveSceneName.js
//=============================================================================

/*:
 * @plugindesc 在存档界面显示场景名字
 * @author Your Name
 *
 * @help
 * 这个插件会在存档界面显示存档时的场景名字。
 * 不需要任何参数设置，直接启用即可。
 *
 * 兼容性说明：
 * - 与大多数存档相关插件兼容
 * - 如果与其他修改存档显示的插件冲突，请调整加载顺序
 */

(function() {
    'use strict';

    // 保存原始方法
    const _DataManager_makeSaveContents = DataManager.makeSaveContents;
    const _DataManager_extractSaveContents = DataManager.extractSaveContents;
    const _Window_SavefileList_drawContents = Window_SavefileList.prototype.drawContents;

    // 在保存数据时添加场景名字
    DataManager.makeSaveContents = function() {
        const contents = _DataManager_makeSaveContents.call(this);
        contents.sceneName = this.getCurrentSceneName();
        return contents;
    };

    // 在读取数据时确保场景名字存在
    DataManager.extractSaveContents = function(contents) {
        _DataManager_extractSaveContents.call(this, contents);
        if (!contents.sceneName) {
            contents.sceneName = "未知场景";
        }
    };

    // 获取当前场景名字
    DataManager.getCurrentSceneName = function() {
        const scene = SceneManager._scene;
        if (!scene) return "未知场景";
        
        const className = scene.constructor.name;
        switch(className) {
            case 'Scene_Map':
                return $dataMap.displayName() || $gameMap.displayName() || "地图";
            case 'Scene_Menu':
                return "菜单";
            case 'Scene_Item':
                return "物品";
            case 'Scene_Skill':
                return "技能";
            case 'Scene_Equip':
                return "装备";
            case 'Scene_Status':
                return "状态";
            case 'Scene_Options':
                return "选项";
            case 'Scene_File':
                return "存档/读档";
            case 'Scene_GameEnd':
                return "结束游戏";
            case 'Scene_Title':
                return "标题画面";
            case 'Scene_Battle':
                return "战斗";
            case 'Scene_Shop':
                return "商店";
            case 'Scene_Name':
                return "起名";
            case 'Scene_Gameover':
                return "游戏结束";
            default:
                // 移除"Scene_"前缀，返回更友好的名字
                return className.replace(/^Scene_/, '');
        }
    };

    // 修改存档列表的绘制方法
    Window_SavefileList.prototype.drawContents = function(info, rect, valid) {
        _Window_SavefileList_drawContents.call(this, info, rect, valid);
        
        if (valid) {
            const sceneName = info.sceneName || "未知场景";
            const bottomRect = new Rectangle(
                rect.x,
                rect.y + rect.height - this.lineHeight(),
                rect.width,
                this.lineHeight()
            );
            this.drawText(sceneName, bottomRect.x, bottomRect.y, bottomRect.width, 'right');
        }
    };

    // 可选：如果你想要在存档详细信息中也显示场景名字
    const _Window_SavefileList_drawGameTitle = Window_SavefileList.prototype.drawGameTitle;
    Window_SavefileList.prototype.drawGameTitle = function(info, x, y, width) {
        _Window_SavefileList_drawGameTitle.call(this, info, x, y, width);
        
        if (info && info.sceneName) {
            const sceneName = info.sceneName;
            this.drawText(sceneName, x, y + this.lineHeight(), width, 'center');
        }
    };

})();