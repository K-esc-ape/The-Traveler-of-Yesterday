// PrivacyPolicy.js
// 游戏首次启动时显示隐私政策，同意后不再弹出，拒绝则退出游戏
// UI 风格模仿 K_AVG 系统的按钮窗口
/*:
 * @plugindesc 首次启动隐私政策确认插件（背景遮挡修复版）
 * @author 虚构
 *
 * @help
 * 插件功能：
 * - 游戏首次启动时（无同意记录）自动显示隐私政策界面。
 * - 点击“同意”后记录同意状态，之后不再弹出。
 * - 点击“拒绝”则直接退出游戏。
 * - 支持鼠标滚轮、拖拽、键盘上下键、Page Up/Down 滚动。
 * - 界面风格与 K_AVG 系统按钮一致。
 *
 * 注意：
 * - 本插件使用 localStorage 保存同意状态，键名为 privacyPolicyAccepted。
 * - 如需清除同意状态（测试用），可在浏览器控制台执行：
 *   localStorage.removeItem('privacyPolicyAccepted');
 */

(function() {

    // ==================== 隐私政策全文（可根据需要修改） ====================
    var PRIVACY_POLICY_TEXT = [
        "隐私政策（作为单机除了内存以外的权限都不需要，但有关规定要求执行此内容）",
        "",
        "欢迎您使用【昨日旅人】！我们非常重视保护您的个人信息和隐私。您可以通过《【昨日旅人】隐私政策》了解我们收集、使用、存储用户个人信息的情况，以及您所享有的相关权利。请您仔细阅读并充分理解相关内容：",
        "为向您提供游戏服务，我们将依据《【昨日旅人】隐私政策》收集、使用、存储必要的信息。",
        "基于您的明示授权，我们可能会申请开启您的【本地储存】设备权限，您有权拒绝或取消授权。",
        "您可以访问、更正、删除您的个人信息，还可以撤回授权同意、注销账号、投诉举报以及调整其他隐私设置。",
        "我们已采取符合业界标准的安全防护措施保护您的个人信息。",
        "如您是未成年人，请您和您的监护人仔细阅读本隐私政策，并在征得您的监护人授权同意的前提下使用我们的服务或向我们提供个人信息。",
        "请您阅读完整版《【昨日旅人】用户协议》及《【昨日旅人】隐私政策》了解详细信息。",
        "如您同意《【昨日旅人】用户协议》及《【昨日旅人】隐私政策》，请您点击“同意”开始使用我们的产品和服务，我们将尽全力保护您的个人信息安全。",
        "更新日期：2021年【  】月【  】日",
        "生效日期：2021年【  】月【  】日",
        "",
        "【昨日旅人】隐私政策",
        "【公馆计划】（注册地址：【见末尾】，以下简称“我们”）系移动应用程序“【昨日旅人】”（以下简称“【昨日旅人】”）的运营者。我们非常重视保护用户（以下简称“您”）的个人信息和隐私。您在使用【昨日旅人】时，我们会收集、使用、保存、共享您的相关个人信息。为呈现我们处理您个人信息的情况，我们特制定《【昨日旅人】隐私政策》（以下简称“隐私政策”），我们承诺严格按照本隐私政策处理您的个人信息。",
        "我们在此提醒您：",
        "在您使用【昨日旅人】前，请您务必认真阅读本隐私政策，充分理解各条款内容，包括但不限于免除或限制我们责任的条款。您知晓并确认，您勾选“同意”本隐私政策并使用【昨日旅人】，就表示您同意我们按照本隐私政策处理您的个人信息。请您知悉，本政策仅适用于我们通过【昨日旅人】向您提供服务所收集的信息，不适用于通过接入【昨日旅人】以向您提供产品或服务的第三方所收集的信息。",
        "本隐私政策将帮助您了解以下内容：",
        "我们如何收集和使用您的个人信息",
        "我们如何保存您的个人信息",
        "我们如何使用Cookies",
        "我们如何共享、转让、公开披露您的个人信息",
        "第三方产品或服务如何获得您的个人信息",
        "我们如何保护您的个人信息",
        "您如何管理您的个人信息",
        "我们如何处理未成年人的个人信息",
        "本隐私政策如何更新",
        "如何联系我们",
        "",
        "我们如何收集和使用您的个人信息",
        "（一）我们如何收集您的个人信息",
        "在您使用【昨日旅人】过程中，我们会按照如下方式收集您的个人信息：",
        "完成注册",
        "当您注册【昨日旅人】账户时，我们需要收集您的手机号码、登录密码、【数据类型】。我们收集您的上述信息是为了帮助您完成【昨日旅人】账户的注册，保护您的账户安全，如您不提供这类信息，我们将无法为您创建账户并正常向您提供服务。",
        "游戏服务",
        "当您使用游戏服务时，我们需要收集您使用的设备ID、设备名称、设备类型和版本。我们收集您的上述信息是为了保障您正常使用我们的服务，维护游戏基础功能的正常运行，优化游戏产品性能，提升您的游戏体验。如您不提供这类信息，您将无法使用游戏服务。",
        "实名认证",
        "当您进行实名认证时，我们需要收集您的姓名、身份证件类型、身份证件号码。同时，为实现实名认证的目的，您同意并授权我们自行或委托第三方向有关实名认证机构（如个人征信机构、政府部门等）提供、查询、核对您的前述身份信息。我们收集您的上述信息是为了履行法定义务，核验用户真实身份、识别用户年龄以及保障系统和服务安全。如您不提供这类信息，您将无法登录【昨日旅人】或在使用【昨日旅人】过程中受到相应限制。",
        "保障网络和服务的安全",
        "为了保障网络和游戏服务的安全性，我们会收集您的设备识别符、IP地址、访问日期和时间。我们收集您的上述信息以营造公平、健康及安全的游戏环境，以打击破坏游戏公平环境或干扰、破坏游戏服务正常进行的行为（如用于检测盗版、扫描外挂、防止作弊等）。如您不提供上述信息，您将无法使用游戏服务。",
        "充值消费",
        "……",
        "设备权限调用情况",
        "在您使用【昨日旅人】过程中，我们需要在必要范围内向您申请获取设备权限。请您知悉，我们不会默认开启您设备的权限，仅在您主动确认开启的情况下，【昨日旅人】才有可能通过设备权限收集您的信息。【昨日旅人】调用的权限、调用权限的目的，以及调用权限前向您询问的情况请见下表：",
        "设备权限", "调用权限的目的", "是否询问", "用户可否关闭权限",
        "网络", "连接网络", "是", "可",
        "麦克风", "语音连麦", "是", "可",
        "……",
        "如您在首次授权开启权限后希望关闭权限，您可以在设备的设置功能中选择关闭权限，从而拒绝我们收集相应的个人信息。",
        "（三）我们如何使用您的个人信息",
        "我们会根据本政策的约定并为实现我们的服务的目的对所收集的个人信息进行使用。",
        "请您注意，您在使用我们提供的服务时所提供的所有个人信息，除非您删除或通过系统设置拒绝我们收集，否则将在您使用我们的服务期间持续授权我们使用。在您注销账号时，我们将停止使用并删除您的个人信息。",
        "我们会对我们提供的服务使用情况进行统计，并可能会与公众或第三方共享这些统计信息，以用于产品开发、服务优化、安全保障的目的。但这些统计信息不包含您的任何身份识别信息。",
        "当我们要将您的个人信息用于本政策未载明的其它用途时，或基于特定目的收集而来的信息用于其他目的时，会通过您主动做出勾选的形式事先征求您的同意。",
        "（四）其他规则",
        "根据相关法律法规及国家标准，以下情形中，我们可能会收集、使用您的相关个人信息而无需征求您的授权同意：",
        "与我们履行法律法规规定的义务相关的；",
        "与国家安全、国防安全直接相关的；",
        "与公共安全、公共卫生、重大公共利益直接相关的；",
        "与刑事侦查、起诉、审批和判决执行等直接相关的；",
        "出于维护个人信息主体或其他个人的生命、财产等重大合法权益但又很难得到本人授权同意的；",
        "所涉及的个人信息是个人信息主体或监护人自行向社会公众公开的；",
        "根据个人信息主体要求签订和履行合同所必需的；",
        "从合法公开披露的信息中收集个人信息的，如合法的新闻报道、政府信息公开等渠道；",
        "维护所提供产品或服务的安全稳定运行所必需的，如发现、处置产品或服务的故障。",
        "",
        "我们如何保存您的个人信息",
        "我们将在本政策载明的目的所需及法律法规要求的最短保存期限之内，保存您的个人信息。前述期限届满后，我们将对您的个人信息做删除或匿名化处理。",
        "我们在中国境内运营过程中收集和产生的个人信息将保存在中国境内（为本隐私政策之目的，“中国境内”不含中国港澳台地区），以下情形除外：",
        "法律有明确规定；",
        "获得您的明确授权；",
        "您要求获取境外服务等个人主动行为。",
        "针对以上情形，我们会确保依据本隐私政策以及相关法律规定对您的个人信息提供足够的保护。",
        "",
        "我们如何使用Cookies和同类技术",
        "我们如何使用Cookies",
        "通过使用Cookies，我们向用户提供安全且具个性化的服务体验。我们和第三方合作伙伴会在您的计算机或移动设备上存储Cookies、Flash Cookies，或浏览器（或关联应用程序）提供的其他通常包含标识符、站点名称以及一些号码和字符的本地存储（以上合称“Cookies”）。我们和我们的第三方合作伙伴可能通过Cookies收集您的信息，并将信息用于以下用途：",
        "安全类Cookies：Cookies可帮助我们保障产品和服务的安全和高效运转。",
        "推荐类Cookies：Cookies可帮助我们为您推荐、展示、推送您可能感兴趣的内容。",
        "……",
        "第三方合作伙伴通过Cookies收集和使用您的信息不受本政策约束，而是受到其自身的信息保护声明约束，我们不对第三方的Cookies或同类技术承担责任。",
        "如果您的浏览器或浏览器附加服务允许，您可修改对Cookies的接受程度或拒绝我们的Cookies。有关详情，请参见https://www.aboutcookies.org/。但如果您这么做，在某些情况下可能会影响您安全使用我们的产品或服务。同时，您仍然将收到商品或服务信息，只是这些商品或服务信息与您的相关性会降低。",
        "我们如何使用同类技术",
        "……",
        "",
        "我们如何共享、转让、公开披露您的个人信息",
        "委托处理",
        "我们会委托第三方服务提供商处理我们所收集的您的个人信息，以便其为我们提供基础设施技术、数据分析、广告投放、营销决策等产品或技术支持。上述委托处理行为受本政策中所声明目的约束，并且我们会以合同的方式对上述受托的第三方服务提供商进行监督。",
        "共享",
        "事先获得您明确的同意或授权，或您要求我们通过电子邮件或其他方式与第三方共享您的个人信息；",
        "根据适用的法律法规规定，或按照政府主管部门的强制性要求进行提供；",
        "与我们的关联公司共享：我们可能会与我们的关联公司共享您的个人信息；但是我们只会共享必要的个人信息，且受本政策中所声明目的的约束；关联公司也将依据本政策采取同等的安全保障措施来保障您的个人信息安全；",
        "与我们的业务合作伙伴共享。我们可能会将您的个人信息共享【业务合作伙伴我自己】。我们共享这些信息的目的是为实现服务所必需，比如我们需要将您的【其实什么都不会收集】共享给【我自己】以向您提供【要求我填你玩就对了】服务。",
        "转让",
        "我们不会将您的个人信息转让给任何公司、组织和个人，但在涉及合并、收购、资产转让或破产清算时，如涉及到个人信息转让，我们会向您告知有关情况，并要求新的持有您个人信息的公司、组织继续受本政策的约束，否则我们将要求该公司、组织重新取得您的授权同意。",
        "公开披露",
        "除非本合同另有约定或法律明确规定，我们不会公开披露您的个人信息。",
        "例外情况",
        "另外，根据相关法律及国家标准，以下情形中，我们可能会共享、转让、公开披露个人信息无需事先征得您的授权同意：",
        "与我们履行法律法规规定的义务相关的；",
        "与国家安全、国防安全直接相关的；",
        "与公共安全、公共卫生、重大公共利益直接相关的；",
        "与刑事侦查、起诉、审判和判决执行等直接相关的；",
        "出于维护个人信息主体或其他个人的生命、财产等重大合法权益但又很难得到本人授权同意的；",
        "个人信息主体或监护人自行向社会公众公开的个人信息；",
        "从合法公开披露的信息中收集个人信息的，如合法的新闻报道、政府信息公开等渠道。",
        "请注意，您在使用我们服务时自愿共享甚至公开分享的信息，可能会涉及您或他人的个人信息甚至个人敏感信息。请您谨慎共享或公开，如所涉信息包含他人个人信息，请您在共享或公开前取得他人同意。",
        "请知悉，根据法律规定，若我们采取技术措施和其他必要措施处理个人信息，使得数据接收方无法重新识别特定个人且不能复原，经上述处理后的数据的共享、转让、公开披露无需另行向您通知并征得您的同意。",
        "",
        "第三方产品或服务如何获得您的个人信息",
        "为了向您提供更丰富和完整的功能，我们会使用下述第三方软件开发工具包（简称“SDK”）为您提供服务。SDK的具体信息收集和使用情况请以SDK运营方的隐私政策或相关声明为准。点击《第三方SDK类服务商目录》可查看我们接入的授权合作伙伴的SDK详情。",
        "SDK名称", "SDK使用目的", "SDK收集的信息", "隐私政策链接",
        "【SDK名称】", "广告投放合作", "设备型号、操作系统版本、IP地址、【数据类型】", "【隐私政策连接】",
        "……",
        "",
        "我们如何保护您的个人信息",
        "我们非常重视个人信息安全，并采取一切合理可行的措施，保护您的个人信息：",
        "我们采取了行业通行的数据保护技术与管理措施，例如网络隔离、数据加密、员工访问控制等措施，以防止其遭到未经授权的访问、披露、篡改、丢失或毁坏。",
        "请您知悉，虽然我们将尽力确保或担保您发送给我们的任何信息的安全性，但互联网环境并非百分之百安全，我们亦不对由此产生或与之相关的任何风险、损失承担责任。",
        "在不幸发生个人信息安全事件后，我们将按照法律法规的要求，及时向您告知：安全事件的基本情况和可能的影响、我们已采取或将要采取的处置措施、您可自主防范和降低风险的建议、对您的补救措施等。我们将及时将事件相关情况以应用程序推送、电子邮件、短信、电话等方式告知您，难以逐一告知个人信息主体时，我们会采取合理、有效的方式发布公告。同时，我们还将按照监管部门要求，主动上报个人信息安全事件的处置情况。",
        "",
        "您如何管理您的个人信息",
        "在您使用【昨日旅人】期间，您可以通过相应页面提示或本隐私政策载明的方式联系我们，以访问、更正、删除您的个人信息，以及行使改变授权同意的范围与注销账号的权利，您的意见会及时得到处理。",
        "访问及更正您的个人信息",
        "如您希望访问或更正您的个人信息，您可以通过点击“【   】-【   】”并根据页面提示进行相应操作，或您通过本隐私政策载明的方式与我们联系，我们将及时响应您的请求。",
        "删除您的个人信息",
        "在以下情形中，您可以通过本隐私政策载明的方式向我们提出删除个人信息的请求：",
        "我们违反法律、行政法规或与您的约定收集、使用个人信息；",
        "我们违反法律、行政法规或与您的约定与第三方共享或转让您的个人信息，我们将立即停止共享、转让行为，并通知第三方及时删除；",
        "我们违反法律、行政法规规定或与您的约定，公开披露您的个人信息，我们将立即停止公开披露的行为，并发布通知要求相关接收方删除相应的信息；",
        "您不再使用我们的产品或服务，或您注销了账号，或我们终止服务及运营。",
        "改变您授权同意的范围",
        "您可以通过设备权限设置或本隐私政策载明的方式与我们联系，以改变同意范围或撤回您的授权。",
        "请您理解，【昨日旅人】可能需要开启部分权限并收集必要的个人信息才能得以实现。当您撤回您的同意时，我们将无法继续为您提供撤回同意所对应的服务，但不会影响此前基于您的授权而开展的个人信息处理服务。",
        "注销账户",
        "如果您希望注销您的账户，您可以通过点击“【   】-【   】”并根据页面提示进行相应操作，或根据本隐私政策载明的方式与我们联系，我们将及时响应您的请求。",
        "您注销上述账户的行为是不可逆的，我们将停止为您提供产品或服务，不再收集您的个人信息，并依据您的要求删除与您账户相关的个人信息或做匿名化处理。",
        "响应您的上述请求",
        "如您无法按照上述方式行使权利的，您可以采取本隐私政策载明的联系方式与我们联系。为保障安全，您可能需要提供书面请求，或以其他方式证明您的身份。我们可能会先要求您验证自己的身份，然后再处理您的请求。",
        "对于您合理的请求，我们原则上不收取费用，但对多次重复、超出合理限度的请求，我们将视情收取一定成本费用。对于那些无端重复、需要过多技术手段、给他人合法权益带来风险或者非常不切实际的请求，我们可能会予以拒绝。",
        "响应情形的例外",
        "在以下情形中，我们将无法响应您的请求:",
        "与我们履行法律法规规定的义务相关的;",
        "与国家安全、国防安全直接相关的;",
        "与公共安全、公共卫生、重大公共利益直接相关的;",
        "与刑事侦查、起诉、审判和执行判决等直接相关的;",
        "我们有充分证据表明个人信息主体存在主观恶意或滥用权利的;",
        "出于维护个人信息主体或其他个人的生命、财产等重大合法权益但又很难得到本人同意的;",
        "响应个人信息主体的请求将导致个人信息主体或其他个人、组织的合法权益受到严重损害的;",
        "涉及商业秘密的。",
        "",
        "我们如何处理未成年人的个人信息",
        "我们非常重视对未成年人个人信息的保护。根据相关法律法规的规定，收集、使用未满14周岁的未成年人的个人信息，需由监护人授权同意；收集、使用已满14周岁未满18周岁的未成年人个人信息，可由监护人授权同意或自行授权同意。",
        "如您为未成年人（尤其是不满14周岁的未成年人），我们要求您请您的父母或其他监护人仔细阅读本隐私政策，并在征得您的监护人授权同意的前提下使用我们的服务或向我们提供信息。",
        "如您是未成年人的监护人，请您关注您所监护的未成年人是否是在您授权同意之后使用我们的产品或服务。如果您对您所监护的未成年人的个人信息有疑问，请通过本隐私政策载明的方式与我们联系。",
        "",
        "本隐私政策如何更新",
        "我们的隐私政策可能会适时发生变更。我们会在本页面上发布对本隐私政策所做的任何变更。对于重大变更，我们还会提供更为显著的通知（我们可能会通过在浏览页面做特别提示等方式，说明隐私政策的具体变更内容）。未经您明确同意，我们不会削减您按照本隐私政策所应享有的权利。",
        "本隐私政策所指的重大变更包括但不限于：我们的服务模式发生重大变化；个人信息共享、转让或公开披露的主要对象发生变化；您参与个人信息处理方面的权利及其行使方式发生重大变化；我们的联系方式及投诉渠道发生变化；个人信息安全影响评估报告表明存在高风险时。",
        "我们还会将本隐私政策的旧版本存档，供您查阅。",
        "",
        "如何联系我们",
        "如果您对本政策或个人信息保护有任何问题，您可以将您的书面疑问、意见或建议通过以下地址寄至客服部门：",
        "名称：【Epacsek】",
        "地址：【广西南宁市西乡塘区西宁路西宁学府A座】",
        "或您也可以通过以下电话与客服部门进行联系：",
        "联系电话：【13471153798】",
        "一般情况下，我们将在十五个工作日内回复。如果您对我们的回复不满意，特别是我们的个人信息处理行为损害了您的合法权益，您还可以向网信、电信、公安及工商等监管部门进行投诉或举报，或通过向被告住所地有管辖权的法院提起诉讼来寻求解决方案。"
    ].join('\n');

    // 本地存储键名
    var STORAGE_KEY = 'privacyPolicyAccepted';

    function hasAccepted() {
        try { return !!localStorage.getItem(STORAGE_KEY); } catch (e) { return false; }
    }

    function setAccepted() {
        try { localStorage.setItem(STORAGE_KEY, 'true'); } catch (e) {}
    }

    // ==================== 隐私政策场景 ====================
    function Scene_PrivacyPolicy() {
        this.initialize.apply(this, arguments);
    }

    Scene_PrivacyPolicy.prototype = Object.create(Scene_Base.prototype);
    Scene_PrivacyPolicy.prototype.constructor = Scene_PrivacyPolicy;

    Scene_PrivacyPolicy.prototype.initialize = function() {
        Scene_Base.prototype.initialize.call(this);
    };

    Scene_PrivacyPolicy.prototype.create = function() {
        // 关键修复：先创建背景（最底层），再创建窗口层和淡入淡出精灵
        this.createBackground();
        // 手动创建窗口层
        var width = Graphics.boxWidth;
        var height = Graphics.boxHeight;
        var x = (Graphics.width - width) / 2;
        var y = (Graphics.height - height) / 2;
        this._windowLayer = new WindowLayer();
        this._windowLayer.move(x, y, width, height);
        this.addChild(this._windowLayer);
        // 创建淡入淡出精灵（最上层，初始透明）
        this._fadeSprite = new ScreenSprite();
        this._fadeSprite.setColor(0, 0, 0);
        this._fadeSprite.opacity = 0;
        this.addChild(this._fadeSprite);

        this.createTextWindow();
        this.createButtonWindows();
        console.log('隐私政策场景已创建');
    };

    Scene_PrivacyPolicy.prototype.createBackground = function() {
        var bg = new Sprite();
        var bmp = new Bitmap(Graphics.width, Graphics.height);
        bmp.fillAll('#000000');
        bg.bitmap = bmp;
        this.addChild(bg);
    };

    Scene_PrivacyPolicy.prototype.createTextWindow = function() {
        var marginX = 40;
        var marginTop = 60;
        var marginBottom = 150;
        var width = Graphics.width - marginX * 2;
        var height = Graphics.height - marginTop - marginBottom;
        this._textWindow = new Window_PrivacyPolicyText(marginX, marginTop, width, height);
        this.addWindow(this._textWindow);
    };

    Scene_PrivacyPolicy.prototype.createButtonWindows = function() {
        var buttonWidth = 160;
        var buttonHeight = 70;
        var spacing = 80;
        var y = Graphics.height - 110;
        var startX = (Graphics.width - (buttonWidth * 2 + spacing)) / 2;

        this._agreeWindow = new Window_PrivacyButton(startX, y, buttonWidth, buttonHeight, '我已阅读并同意');
        this._rejectWindow = new Window_PrivacyButton(startX + buttonWidth + spacing, y, buttonWidth, buttonHeight, '拒绝');
        this.addWindow(this._agreeWindow);
        this.addWindow(this._rejectWindow);
    };

    Scene_PrivacyPolicy.prototype.update = function() {
        Scene_Base.prototype.update.call(this);
        if (TouchInput.isTriggered() || Input.isTriggered('ok')) {
            var mx = TouchInput.x;
            var my = TouchInput.y;
            if (this._agreeWindow && this._agreeWindow.isInside(mx, my)) {
                SoundManager.playOk();
                this.onAgree();
                return;
            }
            if (this._rejectWindow && this._rejectWindow.isInside(mx, my)) {
                SoundManager.playOk();
                this.onReject();
                return;
            }
        }
    };

    Scene_PrivacyPolicy.prototype.onAgree = function() {
        setAccepted();
        if (SceneManager._stack && SceneManager._stack.length > 0) {
            SceneManager.pop();
        } else {
            SceneManager.goto(Scene_Title);
        }
    };

    Scene_PrivacyPolicy.prototype.onReject = function() {
        if (Utils.isNwjs()) {
            nw.App.quit();
        } else if (window.close) {
            window.close();
        } else {
            alert('您必须同意隐私政策才能继续游戏。');
        }
    };

    // ==================== 隐私政策文本窗口 ====================
    function Window_PrivacyPolicyText() {
        this.initialize.apply(this, arguments);
    }

    Window_PrivacyPolicyText.prototype = Object.create(Window_Base.prototype);
    Window_PrivacyPolicyText.prototype.constructor = Window_PrivacyPolicyText;

    Window_PrivacyPolicyText.prototype.initialize = function(x, y, width, height) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this.opacity = 180;
        this._scrollOffset = 0;
        this._dragStartY = null;
        this._dragStartOffset = 0;
        this._lineHeight = 28;
        this._fontSize = 20;
        this.refresh();
    };

    Window_PrivacyPolicyText.prototype.standardFontSize = function() { return this._fontSize; };
    Window_PrivacyPolicyText.prototype.lineHeight = function() { return this._lineHeight; };

    Window_PrivacyPolicyText.prototype.update = function() {
        Window_Base.prototype.update.call(this);
        this.updateScroll();
    };

    Window_PrivacyPolicyText.prototype.updateScroll = function() {
        var scrollDelta = 0;
        // 滚轮
        if (TouchInput.wheelY !== 0) {
            scrollDelta += TouchInput.wheelY > 0 ? 3 : -3;
            TouchInput.wheelY = 0;
        }
        // 鼠标拖拽
        if (TouchInput.isPressed()) {
            var mx = TouchInput.x - this.x;
            var my = TouchInput.y - this.y;
            if (mx >= 0 && mx < this.width && my >= 0 && my < this.height) {
                if (this._dragStartY === null) {
                    this._dragStartY = TouchInput.y;
                    this._dragStartOffset = this._scrollOffset;
                } else {
                    var dy = TouchInput.y - this._dragStartY;
                    var deltaLines = Math.floor(dy / (this._lineHeight / 2));
                    this.setScrollOffset(this._dragStartOffset - deltaLines);
                    return;
                }
            }
        } else {
            this._dragStartY = null;
        }
        // 键盘
        if (Input.isRepeated('down')) scrollDelta += 2;
        if (Input.isRepeated('up')) scrollDelta -= 2;
        if (Input.isTriggered('pagedown')) this.scrollPageDown();
        if (Input.isTriggered('pageup')) this.scrollPageUp();
        if (Input.isTriggered('home')) this.setScrollOffset(0);
        if (Input.isTriggered('end')) this.setScrollOffset(this._maxScrollOffset);

        if (scrollDelta !== 0) {
            this.setScrollOffset(this._scrollOffset + scrollDelta);
        }
    };

    Window_PrivacyPolicyText.prototype.scrollPageDown = function() {
        var lines = Math.floor(this.contents.height / this._lineHeight) - 1;
        this.setScrollOffset(this._scrollOffset + lines);
    };

    Window_PrivacyPolicyText.prototype.scrollPageUp = function() {
        var lines = Math.floor(this.contents.height / this._lineHeight) - 1;
        this.setScrollOffset(this._scrollOffset - lines);
    };

    Window_PrivacyPolicyText.prototype.setScrollOffset = function(value) {
        var max = Math.max(0, this._maxScrollOffset);
        this._scrollOffset = Math.max(0, Math.min(Math.round(value), max));
        this.refresh();
    };

    Window_PrivacyPolicyText.prototype.wrapText = function(text) {
        if (!text) return [];
        var maxWidth = this.contents.width - this.textPadding() * 2;
        var lines = [];
        var paragraphs = text.split('\n');
        for (var i = 0; i < paragraphs.length; i++) {
            var paragraph = paragraphs[i];
            if (paragraph === '') {
                lines.push('');
                continue;
            }
            var currentLine = '';
            var currentWidth = 0;
            for (var j = 0; j < paragraph.length; j++) {
                var ch = paragraph[j];
                var chWidth = this.textWidth(ch);
                if (currentWidth + chWidth > maxWidth) {
                    lines.push(currentLine);
                    currentLine = ch;
                    currentWidth = chWidth;
                } else {
                    currentLine += ch;
                    currentWidth += chWidth;
                }
            }
            if (currentLine) lines.push(currentLine);
        }
        return lines;
    };

    Window_PrivacyPolicyText.prototype.refresh = function() {
        if (!this.contents) return;
        this.contents.clear();
        this.resetFontSettings();
        this._wrappedLines = this.wrapText(PRIVACY_POLICY_TEXT);
        this._totalLines = this._wrappedLines.length;
        var contentHeight = this.contents.height;
        this._visibleLines = Math.floor(contentHeight / this._lineHeight);
        this._maxScrollOffset = Math.max(0, this._totalLines - this._visibleLines);

        var startLine = Math.min(this._scrollOffset, this._maxScrollOffset);
        var endLine = Math.min(startLine + this._visibleLines + 1, this._totalLines);
        var y = this.textPadding();
        this.changeTextColor(this.normalColor());
        for (var i = startLine; i < endLine; i++) {
            this.drawText(this._wrappedLines[i], this.textPadding(), y, this.contents.width - this.textPadding() * 2);
            y += this._lineHeight;
        }
    };

    // ==================== 隐私政策按钮窗口 ====================
    function Window_PrivacyButton() {
        this.initialize.apply(this, arguments);
    }

    Window_PrivacyButton.prototype = Object.create(Window_Base.prototype);
    Window_PrivacyButton.prototype.constructor = Window_PrivacyButton;

    Window_PrivacyButton.prototype.initialize = function(x, y, width, height, text) {
        Window_Base.prototype.initialize.call(this, x, y, width, height);
        this._text = text;
        this.opacity = 200;
        this.activate();
        this.refresh();
    };

    Window_PrivacyButton.prototype.standardFontSize = function() { return 24; };

    Window_PrivacyButton.prototype.refresh = function() {
        if (this.contents) {
            this.contents.clear();
            this.resetFontSettings();
            this.changeTextColor(this.normalColor());
            this.drawText(this._text, 0, 0, this.contents.width, this.contents.height, 'center');
            // 边框
            this.contents.fillRect(0, 0, this.contents.width, 2, 'rgba(255,255,255,0.6)');
            this.contents.fillRect(0, this.contents.height - 2, this.contents.width, 2, 'rgba(255,255,255,0.6)');
            this.contents.fillRect(0, 0, 2, this.contents.height, 'rgba(255,255,255,0.6)');
            this.contents.fillRect(this.contents.width - 2, 0, 2, this.contents.height, 'rgba(255,255,255,0.6)');
        }
    };

    Window_PrivacyButton.prototype.isInside = function(x, y) {
        return x >= this.x && x < this.x + this.width && y >= this.y && y < this.y + this.height;
    };

    // ==================== 场景切换逻辑 ====================
    var _Scene_Title_update = Scene_Title.prototype.update;
    Scene_Title.prototype.update = function() {
        if (!this._privacyPolicyChecked) {
            this._privacyPolicyChecked = true;
            if (!hasAccepted()) {
                console.log('未同意隐私政策，推入隐私政策场景');
                SceneManager.push(Scene_PrivacyPolicy);
                return;
            }
        }
        _Scene_Title_update.call(this);
    };

    console.log("隐私政策插件已加载（背景遮挡修复版）");
})();