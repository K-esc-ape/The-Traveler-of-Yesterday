//=============================================================================



// KNSMZ_Save.js



//=============================================================================



/*:



 * @target MZ
 * @plugindesc 截图式存档场景
 * @author Kanji the Grass
 * @url https://kanjinokusargss3.hatenablog.com/
 * 
 * @param MaxSaveFile
 * @text 保存文件数
 * @type number
 * @min 1
 * @default 10
 * @desc This number includes auto save

 * @param InfoHorzLineColor
 * @text 信息窗口上的边框颜色
 * @type string
 * @default gray

 * @param Vocab * @text 关于

 * @param VocabPrice
 * @type string
 * @parent Vocab
 * @text 钱
 * @default 金钱

 * @param VocabPlace
 * @type string
 * @parent Vocab
 * @text 当前位置
 * @default 当前位置
 * @param Screenshot
 * @text 截图   * @param ImageSize * @text 用于显示的图像尺寸 * @desc Images of save file will be expanded to this size.
 * @type struct<Surface>

 * @parent Screenshot
 * @default {"width":"280","height":"220"}

 * @param ImagePivot
 * @text 图像枢轴
 * @type struct<Point>
 * @parent Screenshot
 * @default {"x":"408","y":"224"}

 * @param RadiusSize
 * @text 图像的移动半径
 * @type struct<Surface>
 * @parent Screenshot
 * @default {"width":"560","height":"80"}
 * @param ImageBorderColor
 * @text 图像的边框颜色
 * @type string
 * @parent Screenshot
 * @default black
 * @param ArrowImage
 * @parent Screenshot
 * @text 箭头平视显示器
 * @type file
 * @dir img/system
 * @default KnsSave_HUD

 * @param ImageExists
 * @parent Screenshot
 * @text 文件存在时的图像
 * @type file
 * @dir img/system
 * @default KnsSave_HasData
 * @desc Used when file exists but screenshot does not.


 * @param NoImageExists
 * @parent Screenshot
 * @text 文件不存在时的图像
 * @type file
 * @dir img/system
 * @default KnsSave_NoData
 * @desc Used when file does not exist.


 * @param UseScreenshot
 * @parent Screenshot
 * @text 使用截图？
 * @type boolean
 * @default true
 * @param WhenUseImage
 * @text 使用屏幕截图时
 * @parent Screenshot

 * @param ImageSaveSize
 * @text 屏幕截图的实际大小
 * @desc Screenshots will be saved in this size, and expanded when displayed.
 * @type struct<Surface>
 * @parent WhenUseImage
 * @default {"width":"128","height":"96"}


 * @param ImageType
 * @parent WhenUseImage
 * @text 图像扩展名（PNG/JPEG）
 * @type select
 * @default jpeg
 * @option .PNG
 * @value png
 * @option .JPEG
 * @value jpeg

 * @param JpegQuality
 * @parent WhenUseImage
 * @text JPEG 质量(1-100)
 * @desc When saved in JPEG format, the lower this value, the lower the image quality and the size.
 * @type number
 * @default 50
 * @min 1
 * @max 100

 * @param SetMonochrome
 * @parent WhenUseImage
 * @text 设置单色？
 * @desc Setting monochrome makes the size reduced, but this is not so effective.
 * @type boolean
 * @default false


 * @param Windows
 * @text 关于视窗
 * @param HelpWindow
 * @parent Windows
 * @type struct<Window>
 * @default {"point":"{\"x\":\"0\",\"y\":\"0\"}","surface":"{\"width\":\"660\",\"height\":\"72\"}","windowType":"0"}



 * @param InfoWindow
 * @parent Windows
 * @type struct<Window>
 * @default {"point":"{\"x\":\"0\",\"y\":\"432\"}","surface":"{\"width\":\"816\",\"height\":\"192\"}","windowType":"0"}

 * @help
 * This plug-in is published under MTCM Blue Licence.
 * https://en.materialcommons.org/mtcm-b-summary
* * 提供两张图像作为名为 KnsSave_HasData 和
 * KnsSave_NoData包括字体“Anton”，并已发布

 * 在“开放字体许可证”下。

 * 如果您想在不编辑的情况下使用它们，

 * 请查看以下许可证条款。

 * https://fonts.google.com/specimen/Anton


 * *Change Log
 * ver.1.0.0(2022/02/19)

 * - Published


 * ver.1.0.1(2022/02/20)



 * - Fixed a miss specifying of JPEG Quality.



 * - Added an English description.



 * 



 * ver.1.0.2(2022/02/20)



 * - Optimized the code.



 * - Changed the display order of windows and sprites(Z-axis).



 */



/*~struct~Window:

 * @param point
 * @text 点
 * @type struct<Point>
 * @param surface
 * @text 大小
 * @type struct<Surface>

 * @param windowType
 * @text 背景类型
 * @type select
 * @default 1


 * @option Window
 * @value 0
 * @option Dark
 * @value 1
 * @option Transparent
 * @value 2



 */



/*~struct~Point:



 * @param x



 * @text X-axis



 * @type number



 * @default 0



 * 



 * @param y



 * @text Y-axis



 * @type number



 * @default 0



 */



/*~struct~Surface:



 * @param width



 * @text Width



 * @type number



 * @default 1



 * @min 1



 * 



 * @param height



 * @text Height



 * @type number



 * @default 1



 * @min 1



 */







/*:ja



 * @target MZ



 * @plugindesc ver.1.0.2 セーブ/ロード画面にスクリーンショットを追加します。



 * @author 莞爾の草



 * @url https://kanjinokusargss3.hatenablog.com/



 * 



 * @param MaxSaveFile



 * @text セーブファイル最大数



 * @type number



 * @min 1



 * @default 25



 * @desc オートセーブ分も含まれます。



 * 



 * @param InfoHorzLineColor



 * @text セーブ詳細ウィンドウ横線の色



 * @type string



 * @default gray



 * 



 * @param Vocab



 * @text 用語集



 * 



 * @param VocabPrice



 * @type string



 * @parent Vocab



 * @text 所持金



 * @default 所持金



 * 



 * @param VocabPlace



 * @type string



 * @parent Vocab



 * @text 現在地



 * @default 現在地



 * 



 * @param Screenshot



 * @text スクショ関連



 * 



 * @param ImageSize



 * @text 画像表示サイズ



 * @desc セーブイメージを表示する際使用する画像のサイズをこのサイズに補正します。



 * @type struct<Surface>



 * @parent Screenshot



 * @default {"width":"280","height":"220"}



 * 



 * @param ImagePivot



 * @text 画像の円運動中心



 * @type struct<Point>



 * @parent Screenshot



 * @default {"x":"408","y":"224"}



 * 



 * @param RadiusSize



 * @text 画像の円運動サイズ



 * @type struct<Surface>



 * @parent Screenshot



 * @default {"width":"560","height":"80"}



 * 



 * @param ImageBorderColor



 * @text 画像の縁取り色



 * @type string



 * @parent Screenshot



 * @default black



 * 



 * @param ArrowImage



 * @parent Screenshot



 * @text 矢印画像



 * @type file



 * @dir img/system



 * @default KnsSave_HUD



 * 



 * @param ImageExists



 * @parent Screenshot



 * @text データがある場合の画像



 * @type file



 * @dir img/system



 * @default KnsSave_HasData



 * @desc セーブファイルは存在してもスクショがない場合に使われます。



 * 



 * @param NoImageExists



 * @parent Screenshot



 * @text データがない場合の画像



 * @type file



 * @dir img/system



 * @default KnsSave_NoData



 * @desc セーブファイルが存在しないときスクショの代わりに使われます。



 * 



 * @param UseScreenshot



 * @parent Screenshot



 * @text スクショを保存するか



 * @type boolean



 * @default true



 * 



 * @param WhenUseImage



 * @text スクショを保存する場合の設定



 * @parent Screenshot



 * 



 * @param ImageSaveSize



 * @text スクショ実寸サイズ



 * @desc セーブデータ上に保存するスクショのサイズです。表示する際は「画像表示サイズ」まで拡大縮小されます。



 * @type struct<Surface>



 * @parent WhenUseImage



 * @default {"width":"128","height":"96"}



 * 



 * @param ImageType



 * @parent WhenUseImage



 * @text 画像拡張子(PNG/JPEG)



 * @type select



 * @default jpeg



 * 



 * @option .PNG



 * @value png



 * 



 * @option .JPEG



 * @value jpeg



 * 



 * @param JpegQuality



 * @parent WhenUseImage



 * @text JPEG圧縮率(1-100)



 * @desc JPEG形式で保存したとき、この値が低いほど画質が下がり容量が軽くなります。



 * @type number



 * @default 50



 * @min 1



 * @max 100



 * 



 * @param SetMonochrome



 * @parent WhenUseImage



 * @text スクショをモノクロに



 * @desc モノクロにすることで容量軽量化を図ります。効果は薄いです。



 * @type boolean



 * @default false



 * 



 * @param Windows



 * @text ウィンドウ関連



 * 



 * @param HelpWindow



 * @parent Windows



 * @type struct<Window>



 * @default {"point":"{\"x\":\"0\",\"y\":\"0\"}","surface":"{\"width\":\"660\",\"height\":\"72\"}","windowType":"0"}



 * 



 * @param InfoWindow



 * @parent Windows



 * @type struct<Window>



 * @default {"point":"{\"x\":\"0\",\"y\":\"432\"}","surface":"{\"width\":\"816\",\"height\":\"192\"}","windowType":"0"}



 * 



 * @help



 * このプラグインはマテコモ青ライセンスの下で提供されます。



 * 利用規約はこちら。



 * https://kanjinokusargss3.hatenablog.com/entry/2020/08/12/184854



 * 



 * セーブ時に保存されたスクリーンショットの画像が



 * セーブ画面でぐるぐる回ります。



 * 



 * アツマールなどのセーブファイルの容量が限られている環境では



 * スクリーンショットの画質をできるだけ落とすことをお勧めします。



 * 



 * ※サンプルで提供されているKnsSave_HasData.png、KnsSave_NoData.pngには



 * 　Open Font Licenseで提供されたフォント『Anton』が使用されています。



 * 　それらの画像を改変しないでそのまま使う場合はそちらをご一読ください。



 * フォント公開ページ：https://fonts.google.com/specimen/Anton



 * 



 * 【更新履歴】



 * ver.1.0.0(2022/02/19)



 * - 公開



 * ver.1.0.1(2022/02/20)



 * - JPEG圧縮率の指定方法が間違っていたため修正。



 * - 英文の説明を追加。



 * ver.1.0.2(2022/02/20)



 * - コードを最適化。



 * - ウィンドウ、スプライトの表示順位(いわゆるZ軸)を変更。



 */



/*~struct~Window:ja



 * @param point



 * @text 座標



 * @type struct<Point>



 * 



 * @param surface



 * @text サイズ



 * @type struct<Surface>



 * 



 * @param windowType



 * @text ウィンドウ背景



 * @type select



 * @default 1



 * 



 * @option ウィンドウ



 * @value 0



 * @option 暗くする



 * @value 1



 * @option 透明



 * @value 2



 */



/*~struct~Point:ja



 * @param x



 * @text X座標



 * @type number



 * @default 0



 * 



 * @param y



 * @text Y座標



 * @type number



 * @default 0



 */



/*~struct~Surface:ja



 * @param width



 * @text 横幅



 * @desc 横幅を数値で指定します



 * @type number



 * @default 1



 * @min 1



 * 



 * @param height



 * @text 縦幅



 * @desc 縦幅を数値で指定します



 * @type number



 * @default 1



 * @min 1



 */







const KNSMZ_Save = {};



(function() {



'use strict';







const KNSMZ_Save_isMV = (typeof Utils !== 'undefined' && Utils.RPGMAKER_NAME === 'MV');







if (KNSMZ_Save_isMV) {







	// Provide missing APIs when running on MV.







	if (!ImageManager.loadBitmapFromUrl) {







		ImageManager.loadBitmapFromUrl = function(url) {







			const bitmap = Bitmap.load(url);







			bitmap.smooth = true;







			return bitmap;







		};







	}







	if (!DataManager.savefileInfo) {







		DataManager.savefileInfo = function(savefileId) {







			return this.loadSavefileInfo(savefileId);







		};







	}







	if (!Window_SavefileList.prototype.indexToSavefileId) {







		Window_SavefileList.prototype.indexToSavefileId = function(index) {







			return index + 1;







		};







	}







	if (!TextManager.autosave) {







		TextManager.autosave = 'Autosave';







	}







}







const param = PluginManager.parameters('KNSMZ_Save');







const safeParse = function(value, fallback) {



	if (value == null || value === '') {



		return fallback;



	}



	try {



		return JsonEx.parse(value);



	} catch (error) {



		if (typeof console !== 'undefined' && console.warn) {



			console.warn('KNSMZ_Save: failed to parse parameter', value, error);



		}



		return fallback;



	}



};







const ensurePoint = function(source, defaults) {



	const result = { x: defaults.x, y: defaults.y };



	if (source) {



		const x = Number(source.x);



		const y = Number(source.y);



		if (!isNaN(x)) {



			result.x = x;



		}



		if (!isNaN(y)) {



			result.y = y;



		}



	}



	return result;



};







const ensureSurface = function(source, defaults, allowZero) {



	const result = { width: defaults.width, height: defaults.height };



	if (source) {



		const width = Number(source.width);



		const height = Number(source.height);



		if (!isNaN(width) && (allowZero ? width >= 0 : width > 0)) {



			result.width = width;



		}



		if (!isNaN(height) && (allowZero ? height >= 0 : height > 0)) {



			result.height = height;



		}



	}



	if (!allowZero) {



		result.width = Math.max(1, result.width);



		result.height = Math.max(1, result.height);



	}



	return result;



};







KNSMZ_Save.MaxSaveFile = Number(param.MaxSaveFile || 25);







//KNSMZ_Save.VocabPrice = String(param.VocabPrice);



KNSMZ_Save.VocabPlace = String(param.VocabPlace);







KNSMZ_Save.ImagePivot = ensurePoint(safeParse(param.ImagePivot, null), { x: 408, y: 224 });



KNSMZ_Save.ImageSize = ensureSurface(safeParse(param.ImageSize, null), { width: 340, height: 220 });



KNSMZ_Save.ImageSaveSize = ensureSurface(safeParse(param.ImageSaveSize, null), { width: 180, height: 96 });



KNSMZ_Save.RadiusSize = ensureSurface(safeParse(param.RadiusSize, null), { width: 560, height: 80 });







KNSMZ_Save.UseScreenshot = param.UseScreenshot === 'true';



// ss settings



KNSMZ_Save.ImageType = String(param.ImageType);



KNSMZ_Save.JpegQuality = Number(param.JpegQuality || 1) / 100;



KNSMZ_Save.SetMonochrome = param.SetMonochrome === 'true';



// img



KNSMZ_Save.ImageExists = String(param.ImageExists);



KNSMZ_Save.NoImageExists = String(param.NoImageExists);



KNSMZ_Save.ArrowImage = String(param.ArrowImage);







KNSMZ_Save.ImageBorderColor = String(param.ImageBorderColor);



KNSMZ_Save.InfoHorzLineColor = String(param.InfoHorzLineColor);







KNSMZ_Save.parseWindow = function(json){



	const obj = safeParse(json, {}) || {};



	const point = ensurePoint(safeParse(obj.point, null), { x: 0, y: 0 });



	const surface = ensureSurface(safeParse(obj.surface, null), { width: 0, height: 0 }, true);



	obj.rect = new Rectangle(point.x, point.y, surface.width, surface.height);



	obj.windowType = Number(obj.windowType || '0');



	return obj;



};



KNSMZ_Save.HelpWindow = KNSMZ_Save.parseWindow(param.HelpWindow);



KNSMZ_Save.InfoWindow = KNSMZ_Save.parseWindow(param.InfoWindow);















//======================================================



// alias DataManager



//======================================================



DataManager.maxSavefiles = function(){ return KNSMZ_Save.MaxSaveFile; };







const _makeSavefileInfo = DataManager.makeSavefileInfo;



DataManager.makeSavefileInfo = function() {



	const info	= _makeSavefileInfo.apply(this, arguments);



	const bitmap = this.makeScreenshot();



	if (bitmap){



		info.snapUrl = bitmap._canvas.toDataURL('image/' + KNSMZ_Save.ImageType, KNSMZ_Save.JpegQuality);



	}



	info.gold	= $gameParty.gold();



	info.place	= $dataMap ? $dataMap.displayName : '';



	return info;



};







DataManager.makeScreenshot = function(){



	const background = SceneManager.backgroundBitmap();



	if (!background || KNSMZ_Save.UseScreenshot === false){



		return null;



	}



	if (typeof background.isReady === 'function' && !background.isReady()) {



		return null;



	}



	if (background.width <= 0 || background.height <= 0){



		return null;



	}



	const width = Math.max(1, KNSMZ_Save.ImageSize.width);



	const height = Math.max(1, KNSMZ_Save.ImageSize.height);







	const newBmp = new Bitmap(width, height);



	newBmp.blt(background, 0, 0, background.width, background.height, 0, 0, width, height);



	if (KNSMZ_Save.SetMonochrome === true){



		newBmp._context.save();



		newBmp._context.globalCompositeOperation = 'color';



		newBmp._context.fillStyle = 'black';



		newBmp._context.fillRect(0, 0, width, height);



		newBmp._context.restore();



	}



	return newBmp;



};







//======================================================



// new Sprite_ScreenShot



//======================================================



class Sprite_ScreenShot extends Sprite{



	loadSS(noData, hasData) {



		if (!this._loadedImg){



			if (this._globalInfo){



				this._loadedImg = hasData;



				if (this._globalInfo.snapUrl){



					try{



						const bitmapFromUrl = ImageManager.loadBitmapFromUrl(



							this._globalInfo.snapUrl);



						if (bitmapFromUrl && typeof bitmapFromUrl.addLoadListener === 'function') {



							bitmapFromUrl.addLoadListener(() => { this._knsWaitingForBitmap = false; this.refresh(); });



						}



						this._loadedImg = bitmapFromUrl;



					}catch (e){



						console.log(e);



					}



				}



			}



			if (!this._loadedImg){



				this._loadedImg = noData;



			}



		}



		return this._loadedImg;



	}



	_knsZIndex(){ return this._knsMoveInfo.ty; }



	fileTitle(){



		if (this._id === 0) {



			return TextManager.autosave;



		} else {



			return TextManager.file + " " + this._id;



		}



	}



	constructor(id, calced, noData, hasData) {



		super(new Bitmap(



			KNSMZ_Save.ImageSize.width + 2,



			KNSMZ_Save.ImageSize.height + 2



		));



		this._id = id;



		this._globalInfo = DataManager.savefileInfo(this._id);



		this._moveList = calced;



		this.moveCount = this._moveList.length;







		this.anchor.x = this.anchor.y = 0.5;



		this.scale.x = this.scale.y = 0;



		this._baseScale = 0;

		this._baseOpacity = 255;

		this._effectScaleX = 1;

		this._effectScaleY = 1;

		this._effectOpacity = 1;

		this._effectRotation = 0;

		this._effectSkewY = 0;

		this._introEffect = null;

		this._flipSign = 1;



		this.bitmap.fillAll(KNSMZ_Save.ImageBorderColor);



		this.loadSS(noData, hasData);



		this._applyVisualState();



	}



	_applyVisualState(){



		const baseScale = this._baseScale != null ? this._baseScale : 0;



		const effectScaleX = this._effectScaleX != null ? this._effectScaleX : 1;



		const effectScaleY = this._effectScaleY != null ? this._effectScaleY : effectScaleX;



		const finalScaleX = baseScale * effectScaleX;



		const finalScaleY = baseScale * effectScaleY;



		this.scale.x = finalScaleX;



		this.scale.y = finalScaleY;



		const baseOpacity = this._baseOpacity != null ? this._baseOpacity : 255;



		const effectOpacity = this._effectOpacity != null ? this._effectOpacity : 1;



		const finalOpacity = Math.round(Math.max(0, Math.min(255, baseOpacity * effectOpacity)));



		this.opacity = finalOpacity;



		const rotation = this._effectRotation || 0;



		if (this.rotation !== rotation){



			this.rotation = rotation;



		}



		if (this.skew && typeof this.skew.y !== 'undefined'){



			this.skew.y = this._effectSkewY || 0;



		}



	}



	_triggerIntroEffect(){



		const duration = 40;



		this._flipSign = this._flipSign ? -this._flipSign : 1;



		const flipSign = this._flipSign;



		this._introEffect = {



			duration,



			elapsed: 0,



			flipSign,



			startScale: 0.55,



			peakScale: 1.18,



			endScale: 1,



			startOpacity: 0,



			endOpacity: 1,



			skewStart: flipSign * 0.75,



			rotationStart: flipSign * 0.45



		};



		this._effectScaleX = this._introEffect.startScale;



		this._effectScaleY = this._introEffect.startScale;



		this._effectOpacity = this._introEffect.startOpacity;



		this._effectSkewY = this._introEffect.skewStart;



		this._effectRotation = this._introEffect.rotationStart;



		this._applyVisualState();



	}



	_updateIntroEffect(){



		if (!this._introEffect){



			return;



		}



		const eff = this._introEffect;



		eff.elapsed = Math.min(eff.elapsed + 1, eff.duration);



		const progress = eff.duration > 0 ? eff.elapsed / eff.duration : 1;



		const eased = 1 - Math.pow(1 - progress, 3);



		const wave = Math.sin(Math.PI * progress);



		const overshootDelta = ((eff.peakScale != null ? eff.peakScale : eff.endScale) - eff.endScale);



		const zoomBase = eff.startScale + (eff.endScale - eff.startScale) * eased;



		const zoom = zoomBase + overshootDelta * wave * (1 - progress * 0.35);



		const depthWave = 0.18 * wave * eff.flipSign;



		this._effectScaleX = zoom + depthWave;



		this._effectScaleY = zoom - depthWave * 0.7;



		const remain = 1 - eased;



		this._effectOpacity = eff.startOpacity + (eff.endOpacity - eff.startOpacity) * Math.pow(progress, 0.65);



		this._effectSkewY = (eff.skewStart * remain) + (0.3 * eff.flipSign * wave * (1 - progress));



		this._effectRotation = (eff.rotationStart * remain) + (0.25 * eff.flipSign * wave * (1 - progress));



		if (eff.elapsed >= eff.duration){



			this._introEffect = null;



			this._effectScaleX = 1;



			this._effectScaleY = 1;



			this._effectOpacity = 1;



			this._effectSkewY = 0;



			this._effectRotation = 0;



		}



	}



	_knsMoveTo(rate){



		this.moveCount = 0;



		const thF = Math.cos(rate);



		const targetScale = Math.max(Math.min(thF * 1.25, 1), 0.625);



		const targetOpacity = Math.max(255 * thF, -20) + 90;



		const baseScale = this._baseScale != null ? this._baseScale : this.scale.x;



		const baseOpacity = this._baseOpacity != null ? this._baseOpacity : this.opacity;



		this._knsMoveInfo = {



			ox: this.x,



			oy: this.y,



			tx: KNSMZ_Save.RadiusSize.width * Math.sin(rate),



			ty: KNSMZ_Save.RadiusSize.height * thF,



			oldScale: baseScale,



			newScale: targetScale,



			oldOpacity: baseOpacity,



			newOpacity: targetOpacity



		}



		this._knsMoveInfo.padX = this._knsMoveInfo.tx - this._knsMoveInfo.ox;



		this._knsMoveInfo.padY = this._knsMoveInfo.ty - this._knsMoveInfo.oy;



		this._knsMoveInfo.padScale = this._knsMoveInfo.newScale - this._knsMoveInfo.oldScale;



		this._knsMoveInfo.padOpacity = this._knsMoveInfo.newOpacity - this._knsMoveInfo.oldOpacity;



	}



	update() {



		super.update();



		if (this.moveCount < this._moveList.length && this._knsMoveInfo) {



			const rate = this._moveList[this.moveCount++];



			this.x = this._knsMoveInfo.padX * rate + this._knsMoveInfo.ox;



			this.y = this._knsMoveInfo.padY * rate + this._knsMoveInfo.oy;



			this._baseScale = this._knsMoveInfo.padScale * rate + this._knsMoveInfo.oldScale;



			this._baseOpacity = this._knsMoveInfo.padOpacity * rate + this._knsMoveInfo.oldOpacity;



		} else if (this._knsMoveInfo){



			this.x = this._knsMoveInfo.tx;



			this.y = this._knsMoveInfo.ty;



			this._baseScale = this._knsMoveInfo.newScale;



			this._baseOpacity = this._knsMoveInfo.newOpacity;



		}



		this._updateIntroEffect();



		this._applyVisualState();



	}





	refresh() {



		const bmp = this.loadSS();



		if (!bmp) {



			return;



		}



		if (typeof bmp.isReady === 'function' && !bmp.isReady()) {



			if (typeof bmp.addLoadListener === 'function' && !this._knsWaitingForBitmap) {



				this._knsWaitingForBitmap = true;



				bmp.addLoadListener(() => { this._knsWaitingForBitmap = false; this.refresh(); });



			}



			return;



		}



		if (this.bitmap && typeof this.bitmap.clear === 'function') {



			this.bitmap.clear();



		}



		this.bitmap.fillAll(KNSMZ_Save.ImageBorderColor);



		this.bitmap.blt(bmp, 0, 0, bmp.width, bmp.height,



			1, 1, this.bitmap.width - 2, this.bitmap.height - 2);



		this.drawNumber();



		this._triggerIntroEffect();



	}



	drawNumber(){



		let h = 28;



		this.bitmap.fontSize = 25;



		const fontFace = $gameSystem.mainFontFace ? $gameSystem.mainFontFace() : Window_Base.prototype.standardFontFace.call(Window_Base.prototype);



		this.bitmap.fontFace = fontFace;



		this.bitmap.drawText(this.fileTitle(), 4, 2, this.bitmap.width, h);



		if (!this._globalInfo) return;



		// プレイ時間の描画



		if (this._globalInfo.playtime) {



			this.bitmap.drawText(



				this._globalInfo.playtime, 0, this.bitmap.height - h,



				this.bitmap.width, h, "right"



			);



		}



	}



}







//======================================================



// new Spriteset_File



//======================================================



class Spriteset_File extends Sprite{



	// create



	constructor(listWindow, infoWindow){



		super();



		this._infoWindow = infoWindow;



		this._listWindow = listWindow;



		this._lastIndex = this._listWindow.index();



		this.x = KNSMZ_Save.ImagePivot.x;



		this.y = KNSMZ_Save.ImagePivot.y;



		this.createFiles();



	}



	createFiles(){



		// move



		const calced = new Array(8);



		for (let i = 0; i < calced.length; i++) calced[i] = (i + 1) / calced.length;



		// img



		const hasData = ImageManager.loadSystem(KNSMZ_Save.ImageExists);



		const noData = ImageManager.loadSystem(KNSMZ_Save.NoImageExists);







		this.sortedChildren = new Array(this._listWindow.maxItems());



		for (let i = 0; i < this.sortedChildren.length; i++){



			const savefileId = this._listWindow.indexToSavefileId ? this._listWindow.indexToSavefileId(i) : (i + 1);



			this.sortedChildren[i] = new Sprite_ScreenShot(



				savefileId, calced, noData, hasData);



		};



		this.addChild(...this.sortedChildren);



	}



	// update



	refreshInfoWindow(){



		this._infoWindow.refresh(this.sortedChildren[this._listWindow.index()]);



	}



	update(){



		super.update();



		this.updateTouchInput();



		const index = this._listWindow.index();



		if (this._lastIndex != index){



			this._lastIndex = index;



			SoundManager.playCursor();



			this.updatePosition();



			this.refreshInfoWindow();



		}



	}



	updateTouchInput(){



		if (this._listWindow.active && TouchInput.isRepeated()){



			if (TouchInput.y < 64){



				// not to fire cancel button of touch ui simultaneously



				return;



			}



			const tx = TouchInput.x - this.x;



			const sp = this.sortedChildren[this._listWindow.index()];



			const w  = 0.5 * sp.width;



			if (sp.x > tx + w) {



				this._listWindow.cursorUp();



			}else if (sp.x + w < tx) {



				this._listWindow.cursorDown();



			}else{



				const ty = TouchInput.y - this.y;



				const h = 0.5 * sp.height;



				if (ty < sp.y + h && ty + h > sp.y) {



					this._listWindow.processOk();



				}



			}



		}



	}



	updatePosition() {



		// set z-axis



		const math = Math.PI / this.sortedChildren.length * 2;



		let index = this._listWindow.index();



		this.sortedChildren.forEach(function(sp, i){ sp._knsMoveTo(math * (i - index)); });



		this.removeChildren();



		this.addChild(...Array.from(this.sortedChildren).sort(function(a, b){



			return a._knsZIndex() - b._knsZIndex();



		}));



	}



	__start(){



		this.sortedChildren.forEach(sp => sp.refresh());



		this.refreshInfoWindow();



		this.updatePosition();



	}



	__terminate(){



		this.sortedChildren.forEach(sp => sp.destroy());



		this.destroy();



	}



}







//======================================================



// new Window_SSStatus



//======================================================



class Window_SSStatus extends Window_Base{



	constructor(rect){



		if (KNSMZ_Save_isMV){



			const r = rect || {};



			super(Number(r.x || 0), Number(r.y || 0), Number(r.width || 0), Number(r.height || 0));



		}else{



			super(rect);



		}



	}



	refresh(sp){



		this.contents.clear();



		if (!sp){



			return;



		}



		this.resetFontSettings();



		this.contents.fillRect(0,34,this.contents.width, 2, KNSMZ_Save.InfoHorzLineColor)



		this.drawText(sp.fileTitle(), 0, 0, 200);



		const info = sp._globalInfo;



		if (!info) return;



		if (info.playtime){



			this.drawText(info.playtime, 0, 0, this.contents.width, "right");



		}



		let x = 0, y = 40, w = 124;



		if (info.faces) {



			info.faces.forEach(function(actor){



				this.drawFace(actor[0], actor[1], x, y, w);



				x += w + 2;



			}, this);



		}



		w = 270;



		x = this.contents.width - w;



		this.drawSubInfo(x, 40, w, KNSMZ_Save.VocabPrice, info.gold, TextManager.currencyUnit);



		this.drawSubInfo(x, 100, w, KNSMZ_Save.VocabPlace, info.place, null);



	}



	drawSubInfo(x, y, w, title, text, unit){



		if (text == undefined) return;



		const systemColor = (typeof ColorManager !== 'undefined' && ColorManager.systemColor) ? ColorManager.systemColor() : this.systemColor();



		this.changeTextColor(systemColor);



		this.drawText(title, x, y, w);



		y += 24;



		if (unit){



			let unitWidth = this.textWidth(unit);



			this.drawText(unit, x + w - unitWidth, y, w);



			w -= unitWidth;



		}



		const normalColor = (typeof ColorManager !== 'undefined' && ColorManager.normalColor) ? ColorManager.normalColor() : this.normalColor();



		this.changeTextColor(normalColor);



		this.drawText(text, x, y, w, "right");



	}



}







//======================================================



// alias Scene_File



//======================================================



// create



const _Scene_File_create = Scene_File.prototype.create;



Scene_File.prototype.create = function() {



	_Scene_File_create.apply(this, arguments);



	this.knsCreateFileDataWindow();



	this.knsCreateScreenShots();



	this.knsCreateFileTouchSprite();



	this._listWindow.y = Graphics.height;



}







Scene_File.prototype.helpWindowRect = function(){ return KNSMZ_Save.HelpWindow.rect; };



const _Scene_File_createHelpWindow = Scene_File.prototype.createHelpWindow;



Scene_File.prototype.createHelpWindow = function(){



	_Scene_File_createHelpWindow.apply(this, arguments);



	const rect = KNSMZ_Save.HelpWindow.rect;



	if (this._helpWindow && this._helpWindow.move && rect){



		const x = Number(rect.x || this._helpWindow.x);



		const y = Number(rect.y || this._helpWindow.y);



		const width = Number(rect.width || this._helpWindow.width);



		const height = Number(rect.height || this._helpWindow.height);



		this._helpWindow.move(x, y, width, height);



	}



	if (this._helpWindow && this._helpWindow.setBackgroundType){



		this._helpWindow.setBackgroundType(KNSMZ_Save.HelpWindow.windowType);



	}



};







Scene_File.prototype.knsCreateFileDataWindow = function (){



	this._infoWindow = new Window_SSStatus(KNSMZ_Save.InfoWindow.rect);



	this._infoWindow.setBackgroundType(KNSMZ_Save.InfoWindow.windowType)



	this.addWindow(this._infoWindow);



}



Scene_File.prototype.knsCreateScreenShots = function () {



	this._spriteset = new Spriteset_File(this._listWindow, this._infoWindow);



	this.addChildAt(this._spriteset, this.children.indexOf(this._backgroundSprite) + 1);



}



Scene_File.prototype.knsCreateFileTouchSprite = function () {



	const img = KNSMZ_Save.ArrowImage;



	this._fileTouchSprite = new Sprite(img && ImageManager.loadSystem(img));



	this.addChildAt(this._fileTouchSprite, this.children.indexOf(this._spriteset) + 1);



}



// main



const _Scene_File_start = Scene_File.prototype.start;



Scene_File.prototype.start = function () {



	_Scene_File_start.apply(this, arguments);



	this._spriteset.__start();



}



const _Scene_File_terminate = Scene_File.prototype.terminate;



Scene_File.prototype.terminate = function () {



	_Scene_File_terminate.apply(this, arguments);



	this._spriteset.__terminate();



}







//======================================================



// alias Window_SavefileList



//======================================================



Window_SavefileList.prototype.refresh = function(){};



Window_SavefileList.prototype.cursorDown = function(wrap){



	Window_Selectable.prototype.cursorDown.call(this, true);



};



Window_SavefileList.prototype.cursorUp = function(wrap){



	Window_Selectable.prototype.cursorUp.call(this, true);



};



Window_SavefileList.prototype.cursorRight = function(wrap){



	this.cursorDown(true);



};



Window_SavefileList.prototype.cursorLeft = function(wrap){



	this.cursorUp(true);



};



})();