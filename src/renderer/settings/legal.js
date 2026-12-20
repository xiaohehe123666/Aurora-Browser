'use strict';

/**
 * Aurora · 协议与规范文本
 * 设置页「协议与规范」分区使用；按界面语言取对应版本，缺失时回退到简体中文。
 * 结构：docs[] = { id, mark, title, tagline, items: [[小标题, 正文], ...] }
 */
(function () {
  const updated = '2026-12-20';

  const DOCS = [
    {
      id: 'disclaimer',
      mark: '01',
      'zh-CN': {
        title: '用户免责协议',
        tagline: '说明 Aurora 按「现状」提供，以及第三方内容与责任的边界。',
        items: [
          ['服务性质', 'Aurora 是基于 Chromium 与 Electron 的免费桌面浏览器，按「现状」和「现有」提供，不保证不中断、无错误或完全满足特定用途。'],
          ['第三方内容', '你浏览的网页、图片、脚本与下载文件均由第三方提供，Aurora 不控制、不审核也不为其背书；请自行判断其真实性、安全性与合法性。'],
          ['账号与第三方服务', '绑定 Microsoft 账户时，登录在独立窗口由 Microsoft 官方页面完成，账户受 Microsoft 服务条款约束；Aurora 不接触也不保存你的密码。'],
          ['数据与备份', '书签、历史记录、设置等默认保存在本机数据目录。请自行定期备份（设置页支持导出与导入）；因设备故障、误删、清理软件或重装系统造成的数据丢失，Aurora 不承担责任。'],
          ['下载与外部程序', '你从网络下载并运行的文件、扩展或脚本，其安全性由你自行判断并承担相应风险。'],
          ['责任限制', '在法律允许的最大范围内，Aurora 及其作者不对间接、附带、特殊或惩罚性损害承担责任；若当地法律不允许此类限制，则以法律规定的最小范围为限。'],
          ['条款更新', '本协议随版本更新，更新后继续使用即视为接受新版本；重大变化会在使用指南中说明。']
        ]
      },
      'zh-TW': {
        title: '使用者免責協議',
        tagline: '說明 Aurora 依「現狀」提供，以及第三方內容與責任的界線。',
        items: [
          ['服務性質', 'Aurora 是基於 Chromium 與 Electron 的免費桌面瀏覽器，依「現狀」與「現有」提供，不保證不中斷、無錯誤或完全符合特定用途。'],
          ['第三方內容', '你瀏覽的網頁、圖片、指令碼與下載檔案均由第三方提供，Aurora 不控制、不審核也不為其背書；請自行判斷其真實性、安全性與合法性。'],
          ['帳號與第三方服務', '綁定 Microsoft 帳戶時，登入會在獨立視窗由 Microsoft 官方頁面完成，帳戶受 Microsoft 服務條款約束；Aurora 不接觸也不儲存你的密碼。'],
          ['資料與備份', '書籤、瀏覽記錄、設定等預設儲存在本機資料目錄。請自行定期備份（設定頁支援匯出與匯入）；因裝置故障、誤刪、清理軟體或重裝系統造成的資料遺失，Aurora 不承擔責任。'],
          ['下載與外部程式', '你從網路下載並執行的檔案、擴充功能或指令碼，其安全性由你自行判斷並承擔相應風險。'],
          ['責任限制', '在法律允許的最大範圍內，Aurora 及其作者不對間接、附帶、特殊或懲罰性損害承擔責任；若當地法律不允許此類限制，則以法律規定的最小範圍為限。'],
          ['條款更新', '本協議隨版本更新，更新後繼續使用即視為接受新版本；重大變更會在使用指南中說明。']
        ]
      },
      en: {
        title: 'User Disclaimer',
        tagline: 'Explains that Aurora is provided “as is”, and the boundaries around third-party content and liability.',
        items: [
          ['Nature of the service', 'Aurora is a free desktop browser built on Chromium and Electron. It is provided “as is” and “as available”, without any guarantee of uninterrupted, error-free operation or fitness for a particular purpose.'],
          ['Third-party content', 'Web pages, images, scripts and downloaded files you visit are provided by third parties. Aurora does not control, review or endorse them; please judge their accuracy, safety and legality yourself.'],
          ['Accounts and third-party services', 'When you link a Microsoft account, sign-in is completed on Microsoft’s official page in a separate window and the account is governed by Microsoft’s terms of service. Aurora never sees or stores your password.'],
          ['Data and backups', 'Bookmarks, history and settings are stored by default in the local data folder. Please back them up regularly (Settings supports export and import). Aurora is not responsible for data loss caused by device failure, accidental deletion, cleanup tools or reinstalling the system.'],
          ['Downloads and external programs', 'You judge the safety of any file, extension or script you download and run, and you bear the corresponding risk.'],
          ['Limitation of liability', 'To the maximum extent permitted by law, Aurora and its author are not liable for indirect, incidental, special or punitive damages. Where local law does not allow such a limitation, liability is limited to the minimum extent the law permits.'],
          ['Changes to these terms', 'These terms are updated with new versions. Continuing to use Aurora after an update means you accept the new version; significant changes will be described in the User Guide.']
        ]
      },
      ja: {
        title: 'ユーザー免責事項',
        tagline: 'Aurora が「現状のまま」提供されること、第三者コンテンツと責任の範囲について説明します。',
        items: [
          ['サービスの性質', 'Aurora は Chromium と Electron をベースにした無料のデスクトップブラウザで、「現状のまま」「提供可能な範囲で」提供されます。中断しないこと、エラーがないこと、特定の目的に適合することを保証しません。'],
          ['第三者コンテンツ', '閲覧するウェブページ、画像、スクリプト、ダウンロードしたファイルはすべて第三者によって提供されます。Aurora はこれらを管理・審査・推奨せず、正確性・安全性・合法性はご自身で判断してください。'],
          ['アカウントと第三者サービス', 'Microsoft アカウントを連携するとき、サインインは別ウィンドウで Microsoft 公式ページ上にて行われ、アカウントは Microsoft の利用規約に従います。Aurora はパスワードを取得も保存もしません。'],
          ['データとバックアップ', 'ブックマーク、履歴、設定などは既定でローカルのデータフォルダに保存されます。定期的にバックアップしてください（設定ページでエクスポート・インポートに対応）。端末の故障、誤削除、クリーンアップツール、OS の再インストールによるデータ損失について、Aurora は責任を負いません。'],
          ['ダウンロードと外部プログラム', 'ダウンロードして実行するファイル、拡張機能、スクリプトの安全性はご自身で判断し、そのリスクを負ってください。'],
          ['責任の制限', '法律で認められる最大限の範囲において、Aurora および作者は間接的、付随的、特別、または懲罰的な損害について責任を負いません。現地法がこのような制限を認めない場合、責任は法律が認める最小限の範囲に限られます。'],
          ['規約の変更', '本規約はバージョンに合わせて更新されます。更新後も使い続けることで新しい規約に同意したものとみなします。重要な変更は使い方ガイドでお知らせします。']
        ]
      },
      ko: {
        title: '사용자 면책 동의서',
        tagline: 'Aurora가 “있는 그대로” 제공된다는 점과 제3자 콘텐츠 및 책임의 경계를 설명합니다.',
        items: [
          ['서비스 성격', 'Aurora는 Chromium과 Electron을 기반으로 한 무료 데스크톱 브라우저로, “있는 그대로” 그리고 “제공 가능한 범위에서” 제공됩니다. 중단되지 않거나 오류가 없거나 특정 목적에 적합함을 보장하지 않습니다.'],
          ['제3자 콘텐츠', '방문하는 웹페이지, 이미지, 스크립트, 다운로드한 파일은 모두 제3자가 제공합니다. Aurora는 이를 통제·검토·보증하지 않으며, 진실성·안전성·합법성은 스스로 판단해야 합니다.'],
          ['계정 및 제3자 서비스', 'Microsoft 계정을 연결할 때 로그인은 별도 창에서 Microsoft 공식 페이지로 진행되며, 계정은 Microsoft 서비스 약관의 적용을 받습니다. Aurora는 비밀번호를 열람하거나 저장하지 않습니다.'],
          ['데이터 및 백업', '북마크, 방문 기록, 설정 등은 기본적으로 이 기기의 데이터 폴더에 저장됩니다. 정기적으로 백업하세요(설정 페이지에서 내보내기·가져오기 지원). 기기 고장, 실수로 삭제, 정리 프로그램, 시스템 재설치로 인한 데이터 손실에 대해 Aurora는 책임지지 않습니다.'],
          ['다운로드 및 외부 프로그램', '다운로드하여 실행하는 파일, 확장 프로그램, 스크립트의 안전성은 스스로 판단해야 하며 그에 따른 위험도 본인이 부담합니다.'],
          ['책임 제한', '법이 허용하는 최대 범위 내에서 Aurora와 그 작성자는 간접적·부수적·특별·징벌적 손해에 대해 책임지지 않습니다. 현지 법률이 이러한 제한을 허용하지 않는 경우 법이 정한 최소 범위로 제한됩니다.'],
          ['약관 변경', '본 약관은 버전에 따라 업데이트됩니다. 업데이트 후 계속 사용하면 새 약관에 동의한 것으로 봅니다. 중요한 변경 사항은 사용 가이드에서 안내합니다.']
        ]
      }
    },
    {
      id: 'rights',
      mark: '02',
      'zh-CN': {
        title: '用户权益',
        tagline: '你在使用 Aurora 时享有的知情、选择与数据控制权利。',
        items: [
          ['知情权', '你可以清楚知道浏览器保存了哪些数据、数据放在哪里、哪些功能需要联网；本页与设置页会如实说明。'],
          ['隐私与数据控制', '浏览记录、书签与设置默认只保存在本机；你可以随时在「隐私与安全」清除浏览数据，或在「备份与重置」导出与恢复。'],
          ['账户自主', '是否绑定 Microsoft 账户完全由你决定；你可以随时更换账户或解除绑定，解绑会同时清除登录会话 Cookie。'],
          ['选择权', '搜索引擎、主页、主题、主题色、地图图源、天气模型等都可以自由更换，天气与日历等内置组件可以关闭。'],
          ['公平使用', '核心浏览功能免费，不设付费解锁，不弹出强制广告。'],
          ['反馈与申诉', '对功能、数据处理方式或本页条款有疑问，可以通过项目反馈渠道提出，我们会在合理时间内回应。'],
          ['未成年人保护', '未成年人应在监护人指导下使用，监护人应对其使用行为进行监督并承担相应责任。']
        ]
      },
      'zh-TW': {
        title: '使用者權益',
        tagline: '你在使用 Aurora 時享有的知情、選擇與資料控制權利。',
        items: [
          ['知情權', '你可以清楚知道瀏覽器儲存了哪些資料、資料放在哪裡、哪些功能需要連網；本頁與設定頁會如實說明。'],
          ['隱私與資料控制', '瀏覽記錄、書籤與設定預設只儲存在本機；你可以隨時在「隱私與安全」清除瀏覽資料，或在「備份與重設」匯出與還原。'],
          ['帳號自主', '是否綁定 Microsoft 帳戶完全由你決定；你可以隨時更換帳戶或解除綁定，解綁會同時清除登入工作階段 Cookie。'],
          ['選擇權', '搜尋引擎、首頁、主題、主題色、地圖圖源、天氣模型等都可以自由更換，天氣與日曆等內建元件可以關閉。'],
          ['公平使用', '核心瀏覽功能免費，不設付費解鎖，不彈出強制廣告。'],
          ['回饋與申訴', '對功能、資料處理方式或本頁條款有疑問，可以透過專案回饋管道提出，我們會在合理時間內回應。'],
          ['未成年人保護', '未成年人應在監護人指導下使用，監護人應對其使用行為進行監督並承擔相應責任。']
        ]
      },
      en: {
        title: 'User Rights',
        tagline: 'Your rights to be informed, to choose, and to control your data when using Aurora.',
        items: [
          ['Right to know', 'You can clearly see what data the browser keeps, where it is stored, and which features need a network connection. This page and the Settings page describe them honestly.'],
          ['Privacy and data control', 'History, bookmarks and settings are stored on this device by default. You can clear browsing data under Privacy & Security at any time, or export and restore it under Backup & Reset.'],
          ['Account freedom', 'Linking a Microsoft account is entirely your choice. You can switch accounts or unlink at any time; unlinking also clears the sign-in session cookies.'],
          ['Freedom of choice', 'Search engine, homepage, theme, accent color, map provider and weather model can all be changed, and built-in widgets such as weather and calendar can be turned off.'],
          ['Fair use', 'Core browsing features are free, with no paid unlocks and no forced ads.'],
          ['Feedback and appeals', 'If you have questions about features, data handling or these terms, raise them through the project’s feedback channel. We will respond within a reasonable time.'],
          ['Minors', 'Minors should use Aurora under the guidance of a guardian, who is responsible for supervising their use.']
        ]
      },
      ja: {
        title: 'ユーザーの権利',
        tagline: 'Aurora を使ううえで、知る権利、選ぶ権利、データを管理する権利があります。',
        items: [
          ['知る権利', 'ブラウザがどのようなデータを保存し、どこに置き、どの機能がネットワークを使うのかを確認できます。本ページと設定ページで正直に説明します。'],
          ['プライバシーとデータ管理', '履歴、ブックマーク、設定は既定でこの端末にのみ保存されます。「プライバシーとセキュリティ」からいつでも閲覧データを消去でき、「バックアップとリセット」からエクスポート・復元できます。'],
          ['アカウントの自由', 'Microsoft アカウントを連携するかどうかは自由です。いつでもアカウントの変更や連携解除ができ、解除するとサインインセッションの Cookie も削除されます。'],
          ['選択の自由', '検索エンジン、ホームページ、テーマ、アクセントカラー、地図プロバイダー、天気モデルは自由に変更でき、天気やカレンダーなどの組み込みウィジェットはオフにできます。'],
          ['公平な利用', '基本の閲覧機能は無料で、有料のロック解除はなく、強制的な広告も表示しません。'],
          ['フィードバックと異議', '機能、データの取り扱い、本規約についての疑問は、プロジェクトのフィードバック窓口からお寄せください。合理的な期間内に回答します。'],
          ['未成年者の保護', '未成年者は保護者の指導のもとで使用してください。保護者はその利用を監督し、相応の責任を負います。']
        ]
      },
      ko: {
        title: '사용자 권리',
        tagline: 'Aurora를 사용할 때 누리는 알 권리, 선택할 권리, 데이터를 통제할 권리입니다.',
        items: [
          ['알 권리', '브라우저가 어떤 데이터를 보관하고 어디에 저장하며 어떤 기능이 네트워크를 사용하는지 명확히 알 수 있습니다. 이 페이지와 설정 페이지에서 사실대로 설명합니다.'],
          ['개인정보 및 데이터 통제', '방문 기록, 북마크, 설정은 기본적으로 이 기기에만 저장됩니다. 언제든지 “개인정보 및 보안”에서 인터넷 사용 정보를 지우거나 “백업 및 초기화”에서 내보내기·복원할 수 있습니다.'],
          ['계정 자율성', 'Microsoft 계정 연결 여부는 전적으로 본인이 결정합니다. 언제든지 계정을 변경하거나 연결을 해제할 수 있으며, 연결 해제 시 로그인 세션 쿠키도 함께 삭제됩니다.'],
          ['선택권', '검색 엔진, 홈페이지, 테마, 강조 색상, 지도 공급자, 날씨 모델 등을 자유롭게 바꿀 수 있고 날씨·캘린더 같은 내장 위젯은 끌 수 있습니다.'],
          ['공정한 사용', '핵심 브라우징 기능은 무료이며 유료 잠금 해제가 없고 강제 광고도 표시하지 않습니다.'],
          ['피드백 및 이의 제기', '기능, 데이터 처리 방식, 본 약관에 대한 문의는 프로젝트 피드백 채널로 보내 주세요. 합리적인 기간 내에 답변합니다.'],
          ['미성년자 보호', '미성년자는 보호자의 지도 아래 사용해야 하며, 보호자는 사용 행위를 감독하고 그에 상응하는 책임을 집니다.']
        ]
      }
    },
    {
      id: 'norms',
      mark: '03',
      'zh-CN': {
        title: '浏览器使用规范',
        tagline: '使用 Aurora 浏览、下载与发布信息时应遵守的行为准则。',
        items: [
          ['合法使用', '使用 Aurora 时应遵守适用法律法规与社会公序良俗，不得利用浏览器实施违法行为。'],
          ['禁止行为', '不得利用 Aurora 进行网络攻击、传播恶意程序、诈骗、侵犯他人知识产权或隐私、非法侵入他人系统或窃取数据。'],
          ['尊重安全机制', '不得绕过浏览器或网站的安全提示、访问控制与身份验证，不得冒用他人账户或伪造来源。'],
          ['下载与传播', '你应对自己下载、保存与传播的内容负责，不得传播法律禁止或侵犯他人权益的信息。'],
          ['第三方条款', '访问特定网站或使用其服务时，还需遵守该网站的条款与隐私政策。'],
          ['不干扰他人', '不得利用浏览器持续占用网络、干扰他人设备或服务的正常运行。']
        ]
      },
      'zh-TW': {
        title: '瀏覽器使用規範',
        tagline: '使用 Aurora 瀏覽、下載與發布資訊時應遵守的行為準則。',
        items: [
          ['合法使用', '使用 Aurora 時應遵守適用法律法規與社會公序良俗，不得利用瀏覽器實施違法行為。'],
          ['禁止行為', '不得利用 Aurora 進行網路攻擊、散布惡意程式、詐騙、侵犯他人智慧財產權或隱私、非法侵入他人系統或竊取資料。'],
          ['尊重安全機制', '不得繞過瀏覽器或網站的安全提示、存取控制與身分驗證，不得冒用他人帳戶或偽造來源。'],
          ['下載與散布', '你應對自己下載、儲存與散布的內容負責，不得散布法律禁止或侵犯他人權益的資訊。'],
          ['第三方條款', '造訪特定網站或使用其服務時，還需遵守該網站的條款與隱私政策。'],
          ['不干擾他人', '不得利用瀏覽器持續佔用網路、干擾他人裝置或服務的正常運作。']
        ]
      },
      en: {
        title: 'Browser Usage Norms',
        tagline: 'Rules of conduct for browsing, downloading and publishing with Aurora.',
        items: [
          ['Lawful use', 'Use Aurora in compliance with applicable laws, regulations and public order; do not use the browser to commit unlawful acts.'],
          ['Prohibited conduct', 'Do not use Aurora for network attacks, spreading malware, fraud, infringing intellectual property or privacy, unauthorized access to other systems, or stealing data.'],
          ['Respect security mechanisms', 'Do not bypass security warnings, access controls or authentication of the browser or of websites, and do not impersonate others or forge origins.'],
          ['Downloads and distribution', 'You are responsible for what you download, save and share, and must not distribute content that is unlawful or infringes the rights of others.'],
          ['Third-party terms', 'When you visit a website or use its services, that site’s terms and privacy policy also apply.'],
          ['Do not disrupt others', 'Do not use the browser to tie up networks or interfere with other people’s devices or services.']
        ]
      },
      ja: {
        title: 'ブラウザ利用規範',
        tagline: 'Aurora で閲覧・ダウンロード・情報発信を行うときの行動規範です。',
        items: [
          ['適法な利用', 'Aurora を使う際は、適用される法令や公序良俗を守り、違法行為に利用しないでください。'],
          ['禁止行為', 'ネットワーク攻撃、マルウェアの拡散、詐欺、他人の知的財産権やプライバシーの侵害、他人のシステムへの不正アクセスやデータ窃取に利用してはなりません。'],
          ['セキュリティ機構の尊重', 'ブラウザやウェブサイトのセキュリティ警告、アクセス制御、認証を回避したり、他人のアカウントをなりすましたり、送信元を偽装したりしてはなりません。'],
          ['ダウンロードと配布', 'ダウンロード・保存・配布する内容はご自身の責任であり、法令で禁じられた情報や他人の権利を侵害する情報を配布してはなりません。'],
          ['第三者の規約', '特定のウェブサイトを訪問したりそのサービスを使ったりする場合、そのサイトの規約とプライバシーポリシーにも従う必要があります。'],
          ['他者への迷惑行為の禁止', 'ブラウザを使ってネットワークを占有し続けたり、他人の端末やサービスの正常な動作を妨げたりしてはなりません。']
        ]
      },
      ko: {
        title: '브라우저 사용 규범',
        tagline: 'Aurora로 탐색·다운로드·정보 게시를 할 때 지켜야 할 행동 규범입니다.',
        items: [
          ['합법적 사용', 'Aurora를 사용할 때는 관련 법령과 공공질서·선량한 풍속을 지켜야 하며, 브라우저를 불법 행위에 이용해서는 안 됩니다.'],
          ['금지 행위', '네트워크 공격, 악성 프로그램 유포, 사기, 타인의 지식재산권이나 개인정보 침해, 타인 시스템 무단 침입, 데이터 절취에 Aurora를 이용해서는 안 됩니다.'],
          ['보안 메커니즘 존중', '브라우저나 웹사이트의 보안 경고, 접근 제어, 신원 확인을 우회하거나 타인 계정을 도용하거나 출처를 위조해서는 안 됩니다.'],
          ['다운로드 및 유포', '다운로드·저장·유포하는 콘텐츠에 대한 책임은 본인에게 있으며, 법으로 금지되거나 타인의 권리를 침해하는 정보를 유포해서는 안 됩니다.'],
          ['제3자 약관', '특정 웹사이트를 방문하거나 그 서비스를 이용할 때는 해당 사이트의 약관과 개인정보 처리방침도 함께 적용됩니다.'],
          ['타인 방해 금지', '브라우저로 네트워크를 계속 점유하거나 타인의 기기·서비스 운영을 방해해서는 안 됩니다.']
        ]
      }
    },
    {
      id: 'law',
      mark: '04',
      'zh-CN': {
        title: '地方法律遵守',
        tagline: '使用 Aurora 时请遵守你所在国家或地区的法律。',
        items: [
          ['适用法律', '你应遵守所在国家或地区的法律法规；在中国大陆使用 Aurora，适用中华人民共和国法律。'],
          ['冲突处理', '若本页条款与你所在地的强制性法律规定不一致，以当地法律为准，其余条款继续有效。'],
          ['跨境访问', '部分网站或服务在特定地区可能无法访问或内容不同；访问前请自行确认是否符合当地法律。'],
          ['第三方服务', '搜索、地图、天气、Microsoft 登录等由第三方提供，其可用性与合规性由相应服务商负责。'],
          ['出口管制', '不得违反适用的出口管制与制裁规定使用、分发或转让本软件。'],
          ['内容责任', '你通过 Aurora 发布、传输或存储的内容由你自行负责。']
        ]
      },
      'zh-TW': {
        title: '地方法律遵守',
        tagline: '使用 Aurora 時請遵守你所在國家或地區的法律。',
        items: [
          ['適用法律', '你應遵守所在國家或地區的法律法規；在中國大陸使用 Aurora，適用中華人民共和國法律。'],
          ['衝突處理', '若本頁條款與你所在地的強制性法律規定不一致，以當地法律為準，其餘條款繼續有效。'],
          ['跨境存取', '部分網站或服務在特定地區可能無法存取或內容不同；存取前請自行確認是否符合當地法律。'],
          ['第三方服務', '搜尋、地圖、天氣、Microsoft 登入等由第三方提供，其可用性與合規性由相應服務商負責。'],
          ['出口管制', '不得違反適用的出口管制與制裁規定使用、散布或轉讓本軟體。'],
          ['內容責任', '你透過 Aurora 發布、傳輸或儲存的內容由你自行負責。']
        ]
      },
      en: {
        title: 'Compliance with Local Laws',
        tagline: 'Please follow the laws of the country or region where you are.',
        items: [
          ['Applicable law', 'You should comply with the laws and regulations of your country or region. For use in mainland China, the laws of the People’s Republic of China apply.'],
          ['Conflicts', 'If these terms conflict with mandatory local law, local law prevails and the remaining terms stay in effect.'],
          ['Cross-border access', 'Some websites or services may be unavailable or differ in certain regions. Before visiting them, confirm that access complies with local law.'],
          ['Third-party services', 'Search, maps, weather and Microsoft sign-in are provided by third parties, and their availability and compliance are the responsibility of those providers.'],
          ['Export controls', 'Do not use, distribute or transfer this software in violation of applicable export control or sanctions rules.'],
          ['Content responsibility', 'You are responsible for any content you publish, transmit or store through Aurora.']
        ]
      },
      ja: {
        title: '現地法の遵守',
        tagline: 'お住まいの国または地域の法律を守って Aurora をご利用ください。',
        items: [
          ['準拠法', 'お住まいの国または地域の法令を遵守してください。中国大陸で Aurora を使う場合は、中華人民共和国の法律が適用されます。'],
          ['抵触する場合', '本ページの規約がお住まいの地域の強行法規と一致しない場合は、現地法を優先し、その他の条項は引き続き有効です。'],
          ['越境アクセス', '一部のウェブサイトやサービスは特定の地域で利用できない、または内容が異なる場合があります。アクセスする前に現地法に適合するかご自身で確認してください。'],
          ['第三者サービス', '検索、地図、天気、Microsoft サインインは第三者により提供され、その可用性と適合性は各サービス提供者が責任を負います。'],
          ['輸出管理', '適用される輸出管理や制裁に関する規定に違反して本ソフトウェアを使用、配布、譲渡してはなりません。'],
          ['コンテンツの責任', 'Aurora を通じて発信、送信、保存する内容はご自身の責任です。']
        ]
      },
      ko: {
        title: '현지 법률 준수',
        tagline: 'Aurora를 사용할 때 거주하는 국가 또는 지역의 법률을 지켜 주세요.',
        items: [
          ['준거법', '거주하는 국가 또는 지역의 법률과 규정을 준수해야 합니다. 중국 본토에서 Aurora를 사용하는 경우 중화인민공화국 법률이 적용됩니다.'],
          ['충돌 처리', '본 페이지의 약관이 거주 지역의 강행 법규와 다를 경우 현지 법률이 우선하며, 나머지 조항은 계속 유효합니다.'],
          ['국경 간 접속', '일부 웹사이트나 서비스는 특정 지역에서 접속할 수 없거나 내용이 다를 수 있습니다. 접속 전에 현지 법률에 부합하는지 스스로 확인하세요.'],
          ['제3자 서비스', '검색, 지도, 날씨, Microsoft 로그인 등은 제3자가 제공하며, 가용성과 규정 준수는 해당 서비스 제공자가 책임집니다.'],
          ['수출 통제', '적용되는 수출 통제 및 제재 규정을 위반하여 본 소프트웨어를 사용·배포·양도해서는 안 됩니다.'],
          ['콘텐츠 책임', 'Aurora를 통해 게시·전송·저장하는 콘텐츠에 대한 책임은 본인에게 있습니다.']
        ]
      }
    },
    {
      id: 'principles',
      mark: '05',
      'zh-CN': {
        title: '基本原则',
        tagline: 'Aurora 在隐私、设计与功能取舍上坚持的底线。',
        items: [
          ['隐私优先', '不收集、不上传浏览记录，不建立个人画像，不接入广告追踪。'],
          ['本地优先', '数据默认留在你的设备上；天气、地图、搜索等联网功能只在提供功能时请求必要数据。'],
          ['透明可控', '每个开关都看得见、关得掉，清除与导出入口始终可达。'],
          ['最小权限', '只申请完成功能所需的系统权限，不常驻后台服务，不静默安装组件。'],
          ['克制设计', '不做诱导点击，不捆绑安装，不弹广告，不改变你的默认设置。'],
          ['安全响应', '发现安全问题欢迎通过反馈渠道告知，我们会尽快评估并修复。']
        ]
      },
      'zh-TW': {
        title: '基本原則',
        tagline: 'Aurora 在隱私、設計與功能取捨上堅持的底線。',
        items: [
          ['隱私優先', '不收集、不上傳瀏覽記錄，不建立個人畫像，不接入廣告追蹤。'],
          ['本機優先', '資料預設留在你的裝置上；天氣、地圖、搜尋等連網功能只在提供功能時請求必要資料。'],
          ['透明可控', '每個開關都看得見、關得掉，清除與匯出入口始終可達。'],
          ['最小權限', '只申請完成功能所需的系統權限，不常駐背景服務，不靜默安裝元件。'],
          ['克制設計', '不做誘導點擊，不綑綁安裝，不彈廣告，不改變你的預設設定。'],
          ['安全回應', '發現安全問題歡迎透過回饋管道告知，我們會儘快評估並修復。']
        ]
      },
      en: {
        title: 'Core Principles',
        tagline: 'The bottom line Aurora holds to on privacy, design and feature trade-offs.',
        items: [
          ['Privacy first', 'We do not collect or upload your browsing history, do not build profiles, and do not embed ad tracking.'],
          ['Local first', 'Data stays on your device by default. Online features such as weather, maps and search request only the data they need to work.'],
          ['Transparent and controllable', 'Every switch is visible and can be turned off; clearing and export entry points are always within reach.'],
          ['Least privilege', 'Request only the system permissions a feature needs, run no background services, and install no components silently.'],
          ['Restrained design', 'No dark patterns, no bundled installs, no pop-up ads, and no silent changes to your defaults.'],
          ['Security response', 'If you find a security issue, report it through the feedback channel; we will assess and fix it as soon as possible.']
        ]
      },
      ja: {
        title: '基本原則',
        tagline: 'Aurora がプライバシー、設計、機能の取捨選択で守り続ける基本方針。',
        items: [
          ['プライバシー優先', '閲覧履歴を収集・送信せず、個人プロファイルを作らず、広告トラッキングも組み込みません。'],
          ['ローカル優先', 'データは既定でお使いの端末に残ります。天気、地図、検索などのオンライン機能は、機能提供に必要なデータだけを要求します。'],
          ['透明で制御可能', 'すべてのスイッチは見えて、オフにできます。消去とエクスポートの入口はいつでもたどり着けます。'],
          ['最小権限', '機能に必要なシステム権限だけを要求し、バックグラウンドサービスを常駐させず、コンポーネントを黙ってインストールしません。'],
          ['控えめな設計', 'ダークパターン、バンドルインストール、ポップアップ広告は行わず、既定の設定を勝手に変更しません。'],
          ['セキュリティへの対応', '脆弱性を見つけた場合はフィードバック窓口からお知らせください。速やかに評価し修正します。']
        ]
      },
      ko: {
        title: '기본 원칙',
        tagline: 'Aurora가 개인정보, 디자인, 기능 선택에서 지켜 온 기본선입니다.',
        items: [
          ['개인정보 우선', '방문 기록을 수집·전송하지 않고, 개인 프로파일을 만들지 않으며, 광고 추적을 넣지 않습니다.'],
          ['로컬 우선', '데이터는 기본적으로 기기에 남습니다. 날씨, 지도, 검색 같은 온라인 기능은 기능 제공에 필요한 데이터만 요청합니다.'],
          ['투명하고 통제 가능', '모든 스위치는 보이고 끌 수 있으며, 지우기와 내보내기 입구는 언제나 닿을 수 있습니다.'],
          ['최소 권한', '기능에 필요한 시스템 권한만 요청하고, 백그라운드 서비스를 상주시키지 않으며, 구성 요소를 몰래 설치하지 않습니다.'],
          ['절제된 디자인', '유도 클릭, 번들 설치, 팝업 광고를 하지 않으며 기본 설정을 몰래 바꾸지 않습니다.'],
          ['보안 대응', '보안 문제를 발견하면 피드백 채널로 알려 주세요. 신속히 평가하고 수정합니다.']
        ]
      }
    }
  ];

  function forLang(code) {
    const lang = DOCS[0][code] ? code : 'zh-CN';
    return DOCS.map((d) => ({
      id: d.id,
      mark: d.mark,
      title: d[lang].title,
      tagline: d[lang].tagline,
      items: d[lang].items
    }));
  }

  window.AURORA_LEGAL = { updated, docs: DOCS, forLang };
})();
