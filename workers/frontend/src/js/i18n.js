/**
 * DOGLC Digital Wallet - Internationalization (i18n)
 * Support for 8 languages: English (default), Thai, Chinese, Khmer, Korean, Indonesian, Japanese, Vietnamese
 */

class I18nManager {
    constructor() {
        this.currentLanguage = 'en'; // Default to English
        this.translations = {};
        this.fallbackLanguage = 'en';
        
        // Initialize translations
        this.initTranslations();
    }

    initTranslations() {
        this.translations = {
            en: {
                // Header & Navigation
                'wallet.title': 'Digital Wallet',
                'header.profile': 'Profile',
                'header.notifications': 'Notifications',
                'header.settings': 'Settings',
                
                // Tabs
                'tab.wallet': 'Wallet',
                'tab.market': 'Market',
                'tab.perpetuals': 'Perpetuals',
                'tab.transactions': 'Transactions',
                
                // Wallet Overview
                'wallet.total_balance': 'Total Balance',
                'wallet.today_change': "Today's Change",
                'wallet.portfolio_value': 'Portfolio Value',
                'wallet.available_balance': 'Available Balance',
                
                // Assets
                'assets.title': 'Your Assets',
                'assets.view_all': 'View All',
                'assets.balance': 'Balance',
                'assets.change': 'Change',
                'assets.price': 'Price',
                
                // Quick Actions
                'actions.deposit': 'Deposit',
                'actions.withdraw': 'Withdraw',
                'actions.transfer': 'Transfer',
                'actions.buy': 'Buy',
                'actions.sell': 'Sell',
                'actions.exchange': 'Exchange',
                
                // Market
                'market.title': 'Market Overview',
                'market.trending': 'Trending',
                'market.gainers': 'Top Gainers',
                'market.losers': 'Top Losers',
                'market.volume': 'Volume',
                'market.market_cap': 'Market Cap',
                
                // Perpetuals Trading
                'perpetuals.title': 'Perpetuals Trading',
                'perpetuals.question': "Will BTC's price go up or down?",
                'perpetuals.up': 'Up',
                'perpetuals.down': 'Down',
                'perpetuals.trade_amount': 'Trade Amount',
                'perpetuals.leverage': 'Leverage',
                'perpetuals.my_trades': 'My Trades',
                'perpetuals.trade_now': 'Trade Now',
                'perpetuals.pnl': 'P&L',
                
                // Transactions
                'transactions.title': 'Recent Transactions',
                'transactions.all': 'All Transactions',
                'transactions.pending': 'Pending',
                'transactions.completed': 'Completed',
                'transactions.type.deposit': 'Deposit',
                'transactions.type.withdrawal': 'Withdrawal',
                'transactions.type.transfer': 'Transfer',
                'transactions.type.trade': 'Trade',
                
                // Common
                'common.loading': 'Loading...',
                'common.error': 'Error',
                'common.success': 'Success',
                'common.confirm': 'Confirm',
                'common.cancel': 'Cancel',
                'common.save': 'Save',
                'common.back': 'Back',
                'common.next': 'Next',
                'common.amount': 'Amount',
                'common.total': 'Total',
                'common.balance': 'Balance',
                'common.available': 'Available',
            },
            
            th: {
                // Header & Navigation
                'wallet.title': 'กระเป๋าเงินดิจิทัล',
                'header.profile': 'โปรไฟล์',
                'header.notifications': 'การแจ้งเตือน',
                'header.settings': 'การตั้งค่า',
                
                // Tabs
                'tab.wallet': 'กระเป๋าเงิน',
                'tab.market': 'ตลาด',
                'tab.perpetuals': 'เทรดฟิวเจอร์',
                'tab.transactions': 'รายการ',
                
                // Wallet Overview
                'wallet.total_balance': 'ยอดรวมทั้งหมด',
                'wallet.today_change': 'การเปลี่ยนแปลงวันนี้',
                'wallet.portfolio_value': 'มูลค่าพอร์ตโฟลิโอ',
                'wallet.available_balance': 'ยอดคงเหลือ',
                
                // Assets
                'assets.title': 'สินทรัพย์ของคุณ',
                'assets.view_all': 'ดูทั้งหมด',
                'assets.balance': 'ยอดคงเหลือ',
                'assets.change': 'การเปลี่ยนแปลง',
                'assets.price': 'ราคา',
                
                // Quick Actions
                'actions.deposit': 'ฝากเงิน',
                'actions.withdraw': 'ถอนเงิน',
                'actions.transfer': 'โอนเงิน',
                'actions.buy': 'ซื้อ',
                'actions.sell': 'ขาย',
                'actions.exchange': 'แลกเปลี่ยน',
                
                // Market
                'market.title': 'ภาพรวมตลาด',
                'market.trending': 'กำลังฮิต',
                'market.gainers': 'ขึ้นสูงสุด',
                'market.losers': 'ลงต่ำสุด',
                'market.volume': 'ปริมาณ',
                'market.market_cap': 'มูลค่าตลาด',
                
                // Perpetuals Trading
                'perpetuals.title': 'เทรดฟิวเจอร์',
                'perpetuals.question': 'ราคา BTC จะขึ้นหรือลง?',
                'perpetuals.up': 'ขึ้น',
                'perpetuals.down': 'ลง',
                'perpetuals.trade_amount': 'จำนวนเทรด',
                'perpetuals.leverage': 'เลเวอเรจ',
                'perpetuals.my_trades': 'เทรดของฉัน',
                'perpetuals.trade_now': 'เทรดเลย',
                'perpetuals.pnl': 'กำไร/ขาดทุน',
                
                // Transactions
                'transactions.title': 'รายการล่าสุด',
                'transactions.all': 'รายการทั้งหมด',
                'transactions.pending': 'รอดำเนินการ',
                'transactions.completed': 'เสร็จสิ้น',
                'transactions.type.deposit': 'ฝากเงิน',
                'transactions.type.withdrawal': 'ถอนเงิน',
                'transactions.type.transfer': 'โอนเงิน',
                'transactions.type.trade': 'เทรด',
                
                // Common
                'common.loading': 'กำลังโหลด...',
                'common.error': 'เกิดข้อผิดพลาด',
                'common.success': 'สำเร็จ',
                'common.confirm': 'ยืนยัน',
                'common.cancel': 'ยกเลิก',
                'common.save': 'บันทึก',
                'common.back': 'กลับ',
                'common.next': 'ถัดไป',
                'common.amount': 'จำนวน',
                'common.total': 'รวม',
                'common.balance': 'ยอดคงเหลือ',
                'common.available': 'พร้อมใช้',
            },
            
            zh: {
                // Header & Navigation
                'wallet.title': '数字钱包',
                'header.profile': '个人资料',
                'header.notifications': '通知',
                'header.settings': '设置',
                
                // Tabs
                'tab.wallet': '钱包',
                'tab.market': '市场',
                'tab.perpetuals': '永续合约',
                'tab.transactions': '交易记录',
                
                // Wallet Overview
                'wallet.total_balance': '总余额',
                'wallet.today_change': '今日变化',
                'wallet.portfolio_value': '投资组合价值',
                'wallet.available_balance': '可用余额',
                
                // Assets
                'assets.title': '您的资产',
                'assets.view_all': '查看全部',
                'assets.balance': '余额',
                'assets.change': '变化',
                'assets.price': '价格',
                
                // Quick Actions
                'actions.deposit': '充值',
                'actions.withdraw': '提现',
                'actions.transfer': '转账',
                'actions.buy': '买入',
                'actions.sell': '卖出',
                'actions.exchange': '兑换',
                
                // Market
                'market.title': '市场概况',
                'market.trending': '热门',
                'market.gainers': '涨幅榜',
                'market.losers': '跌幅榜',
                'market.volume': '成交量',
                'market.market_cap': '市值',
                
                // Perpetuals Trading
                'perpetuals.title': '永续合约交易',
                'perpetuals.question': 'BTC价格会上涨还是下跌？',
                'perpetuals.up': '上涨',
                'perpetuals.down': '下跌',
                'perpetuals.trade_amount': '交易金额',
                'perpetuals.leverage': '杠杆',
                'perpetuals.my_trades': '我的交易',
                'perpetuals.trade_now': '立即交易',
                'perpetuals.pnl': '盈亏',
                
                // Transactions
                'transactions.title': '最近交易',
                'transactions.all': '全部交易',
                'transactions.pending': '待处理',
                'transactions.completed': '已完成',
                'transactions.type.deposit': '充值',
                'transactions.type.withdrawal': '提现',
                'transactions.type.transfer': '转账',
                'transactions.type.trade': '交易',
                
                // Common
                'common.loading': '加载中...',
                'common.error': '错误',
                'common.success': '成功',
                'common.confirm': '确认',
                'common.cancel': '取消',
                'common.save': '保存',
                'common.back': '返回',
                'common.next': '下一步',
                'common.amount': '金额',
                'common.total': '总计',
                'common.balance': '余额',
                'common.available': '可用',
            },
            
            km: {
                // Header & Navigation (Khmer)
                'wallet.title': 'កាបូបឌីជីថល',
                'header.profile': 'ប្រវត្តិរូប',
                'header.notifications': 'ការជូនដំណឹង',
                'header.settings': 'ការកំណត់',
                
                // Tabs
                'tab.wallet': 'កាបូប',
                'tab.market': 'ទីផ្សារ',
                'tab.perpetuals': 'ពាណិជ្ជកម្ម',
                'tab.transactions': 'ប្រតិបត្តិការ',
                
                // Wallet Overview
                'wallet.total_balance': 'សមតុល្យសរុប',
                'wallet.today_change': 'ការផ្លាស់ប្តូរថ្ងៃនេះ',
                'wallet.portfolio_value': 'តម្លៃផលប័ត្រ',
                'wallet.available_balance': 'សមតុល្យដែលអាចប្រើបាន',
                
                // Assets
                'assets.title': 'ទ្រព្យសម្បត្តិរបស់អ្នក',
                'assets.view_all': 'មើលទាំងអស់',
                'assets.balance': 'សមតុល្យ',
                'assets.change': 'ការផ្លាស់ប្តូរ',
                'assets.price': 'តម្លៃ',
                
                // Quick Actions
                'actions.deposit': 'ដាក់ប្រាក់',
                'actions.withdraw': 'ដកប្រាក់',
                'actions.transfer': 'ផ្ទេរ',
                'actions.buy': 'ទិញ',
                'actions.sell': 'លក់',
                'actions.exchange': 'ប្តូរ',
                
                // Market
                'market.title': 'ទិដ្ឋភាពទីផ្សារ',
                'market.trending': 'ពេញនិយម',
                'market.gainers': 'កំណើនខ្ពស់',
                'market.losers': 'ធ្លាក់ចុះខ្ពស់',
                'market.volume': 'បរិមាណ',
                'market.market_cap': 'តម្លៃទីផ្សារ',
                
                // Perpetuals Trading
                'perpetuals.title': 'ពាណិជ្ជកម្មអាជីវកម្ម',
                'perpetuals.question': 'តម្លៃ BTC នឹងកើនឬធ្លាក់?',
                'perpetuals.up': 'កើន',
                'perpetuals.down': 'ធ្លាក់',
                'perpetuals.trade_amount': 'ចំនួនពាណិជ្ជកម្ម',
                'perpetuals.leverage': 'ការប្រើប្រាស់',
                'perpetuals.my_trades': 'ពាណិជ្ជកម្មរបស់ខ្ញុំ',
                'perpetuals.trade_now': 'ពាណិជ្ជកម្មឥឡូវ',
                'perpetuals.pnl': 'ការចំណេញ/ការខាត',
                
                // Transactions
                'transactions.title': 'ប្រតិបត្តិការថ្មីៗ',
                'transactions.all': 'ប្រតិបត្តិការទាំងអស់',
                'transactions.pending': 'កំពុងរង់ចាំ',
                'transactions.completed': 'បានបញ្ចប់',
                'transactions.type.deposit': 'ដាក់ប្រាក់',
                'transactions.type.withdrawal': 'ដកប្រាក់',
                'transactions.type.transfer': 'ផ្ទេរ',
                'transactions.type.trade': 'ពាណិជ្ជកម្ម',
                
                // Common
                'common.loading': 'កំពុងផ្ទុក...',
                'common.error': 'កំហុស',
                'common.success': 'ជោគជ័យ',
                'common.confirm': 'បញ្ជាក់',
                'common.cancel': 'បោះបង់',
                'common.save': 'រក្សាទុក',
                'common.back': 'ត្រលប់',
                'common.next': 'បន្ទាប់',
                'common.amount': 'ចំនួន',
                'common.total': 'សរុប',
                'common.balance': 'សមតុល្យ',
                'common.available': 'អាចប្រើបាន',
            },
            
            ko: {
                // Header & Navigation (Korean)
                'wallet.title': '디지털 지갑',
                'header.profile': '프로필',
                'header.notifications': '알림',
                'header.settings': '설정',
                
                // Tabs
                'tab.wallet': '지갑',
                'tab.market': '마켓',
                'tab.perpetuals': '무기한 계약',
                'tab.transactions': '거래 내역',
                
                // Wallet Overview
                'wallet.total_balance': '총 잔액',
                'wallet.today_change': '오늘의 변화',
                'wallet.portfolio_value': '포트폴리오 가치',
                'wallet.available_balance': '사용 가능 잔액',
                
                // Assets
                'assets.title': '보유 자산',
                'assets.view_all': '전체 보기',
                'assets.balance': '잔액',
                'assets.change': '변화',
                'assets.price': '가격',
                
                // Quick Actions
                'actions.deposit': '입금',
                'actions.withdraw': '출금',
                'actions.transfer': '송금',
                'actions.buy': '구매',
                'actions.sell': '판매',
                'actions.exchange': '교환',
                
                // Market
                'market.title': '마켓 개요',
                'market.trending': '인기',
                'market.gainers': '상승률 상위',
                'market.losers': '하락률 상위',
                'market.volume': '거래량',
                'market.market_cap': '시가총액',
                
                // Perpetuals Trading
                'perpetuals.title': '무기한 계약 거래',
                'perpetuals.question': 'BTC 가격이 상승할까요 하락할까요?',
                'perpetuals.up': '상승',
                'perpetuals.down': '하락',
                'perpetuals.trade_amount': '거래 금액',
                'perpetuals.leverage': '레버리지',
                'perpetuals.my_trades': '내 거래',
                'perpetuals.trade_now': '지금 거래',
                'perpetuals.pnl': '손익',
                
                // Transactions
                'transactions.title': '최근 거래',
                'transactions.all': '모든 거래',
                'transactions.pending': '대기 중',
                'transactions.completed': '완료됨',
                'transactions.type.deposit': '입금',
                'transactions.type.withdrawal': '출금',
                'transactions.type.transfer': '송금',
                'transactions.type.trade': '거래',
                
                // Common
                'common.loading': '로딩 중...',
                'common.error': '오류',
                'common.success': '성공',
                'common.confirm': '확인',
                'common.cancel': '취소',
                'common.save': '저장',
                'common.back': '뒤로',
                'common.next': '다음',
                'common.amount': '금액',
                'common.total': '총계',
                'common.balance': '잔액',
                'common.available': '사용 가능',
            },
            
            id: {
                // Header & Navigation (Indonesian)
                'wallet.title': 'Dompet Digital',
                'header.profile': 'Profil',
                'header.notifications': 'Notifikasi',
                'header.settings': 'Pengaturan',
                
                // Tabs
                'tab.wallet': 'Dompet',
                'tab.market': 'Pasar',
                'tab.perpetuals': 'Perpetual',
                'tab.transactions': 'Transaksi',
                
                // Wallet Overview
                'wallet.total_balance': 'Total Saldo',
                'wallet.today_change': 'Perubahan Hari Ini',
                'wallet.portfolio_value': 'Nilai Portofolio',
                'wallet.available_balance': 'Saldo Tersedia',
                
                // Assets
                'assets.title': 'Aset Anda',
                'assets.view_all': 'Lihat Semua',
                'assets.balance': 'Saldo',
                'assets.change': 'Perubahan',
                'assets.price': 'Harga',
                
                // Quick Actions
                'actions.deposit': 'Setor',
                'actions.withdraw': 'Tarik',
                'actions.transfer': 'Transfer',
                'actions.buy': 'Beli',
                'actions.sell': 'Jual',
                'actions.exchange': 'Tukar',
                
                // Market
                'market.title': 'Ringkasan Pasar',
                'market.trending': 'Trending',
                'market.gainers': 'Naik Tertinggi',
                'market.losers': 'Turun Tertinggi',
                'market.volume': 'Volume',
                'market.market_cap': 'Kapitalisasi Pasar',
                
                // Perpetuals Trading
                'perpetuals.title': 'Trading Perpetual',
                'perpetuals.question': 'Apakah harga BTC akan naik atau turun?',
                'perpetuals.up': 'Naik',
                'perpetuals.down': 'Turun',
                'perpetuals.trade_amount': 'Jumlah Trading',
                'perpetuals.leverage': 'Leverage',
                'perpetuals.my_trades': 'Trading Saya',
                'perpetuals.trade_now': 'Trading Sekarang',
                'perpetuals.pnl': 'Untung/Rugi',
                
                // Transactions
                'transactions.title': 'Transaksi Terakhir',
                'transactions.all': 'Semua Transaksi',
                'transactions.pending': 'Pending',
                'transactions.completed': 'Selesai',
                'transactions.type.deposit': 'Setor',
                'transactions.type.withdrawal': 'Tarik',
                'transactions.type.transfer': 'Transfer',
                'transactions.type.trade': 'Trading',
                
                // Common
                'common.loading': 'Memuat...',
                'common.error': 'Error',
                'common.success': 'Berhasil',
                'common.confirm': 'Konfirmasi',
                'common.cancel': 'Batal',
                'common.save': 'Simpan',
                'common.back': 'Kembali',
                'common.next': 'Selanjutnya',
                'common.amount': 'Jumlah',
                'common.total': 'Total',
                'common.balance': 'Saldo',
                'common.available': 'Tersedia',
            },
            
            ja: {
                // Header & Navigation (Japanese)
                'wallet.title': 'デジタルウォレット',
                'header.profile': 'プロフィール',
                'header.notifications': '通知',
                'header.settings': '設定',
                
                // Tabs
                'tab.wallet': 'ウォレット',
                'tab.market': 'マーケット',
                'tab.perpetuals': '無期限契約',
                'tab.transactions': '取引履歴',
                
                // Wallet Overview
                'wallet.total_balance': '総残高',
                'wallet.today_change': '今日の変化',
                'wallet.portfolio_value': 'ポートフォリオ価値',
                'wallet.available_balance': '利用可能残高',
                
                // Assets
                'assets.title': '保有資産',
                'assets.view_all': 'すべて表示',
                'assets.balance': '残高',
                'assets.change': '変化',
                'assets.price': '価格',
                
                // Quick Actions
                'actions.deposit': '入金',
                'actions.withdraw': '出金',
                'actions.transfer': '送金',
                'actions.buy': '購入',
                'actions.sell': '売却',
                'actions.exchange': '交換',
                
                // Market
                'market.title': 'マーケット概要',
                'market.trending': 'トレンド',
                'market.gainers': '上昇率上位',
                'market.losers': '下落率上位',
                'market.volume': '出来高',
                'market.market_cap': '時価総額',
                
                // Perpetuals Trading
                'perpetuals.title': '無期限契約取引',
                'perpetuals.question': 'BTCの価格は上がるか下がるか？',
                'perpetuals.up': '上昇',
                'perpetuals.down': '下落',
                'perpetuals.trade_amount': '取引金額',
                'perpetuals.leverage': 'レバレッジ',
                'perpetuals.my_trades': 'マイトレード',
                'perpetuals.trade_now': '今すぐ取引',
                'perpetuals.pnl': '損益',
                
                // Transactions
                'transactions.title': '最近の取引',
                'transactions.all': 'すべての取引',
                'transactions.pending': '保留中',
                'transactions.completed': '完了',
                'transactions.type.deposit': '入金',
                'transactions.type.withdrawal': '出金',
                'transactions.type.transfer': '送金',
                'transactions.type.trade': '取引',
                
                // Common
                'common.loading': '読み込み中...',
                'common.error': 'エラー',
                'common.success': '成功',
                'common.confirm': '確認',
                'common.cancel': 'キャンセル',
                'common.save': '保存',
                'common.back': '戻る',
                'common.next': '次へ',
                'common.amount': '金額',
                'common.total': '合計',
                'common.balance': '残高',
                'common.available': '利用可能',
            },
            
            vi: {
                // Header & Navigation (Vietnamese)
                'wallet.title': 'Ví Điện Tử',
                'header.profile': 'Hồ Sơ',
                'header.notifications': 'Thông Báo',
                'header.settings': 'Cài Đặt',
                
                // Tabs
                'tab.wallet': 'Ví',
                'tab.market': 'Thị Trường',
                'tab.perpetuals': 'Hợp Đồng Vĩnh Viễn',
                'tab.transactions': 'Giao Dịch',
                
                // Wallet Overview
                'wallet.total_balance': 'Tổng Số Dư',
                'wallet.today_change': 'Thay Đổi Hôm Nay',
                'wallet.portfolio_value': 'Giá Trị Danh Mục',
                'wallet.available_balance': 'Số Dư Khả Dụng',
                
                // Assets
                'assets.title': 'Tài Sản Của Bạn',
                'assets.view_all': 'Xem Tất Cả',
                'assets.balance': 'Số Dư',
                'assets.change': 'Thay Đổi',
                'assets.price': 'Giá',
                
                // Quick Actions
                'actions.deposit': 'Nạp Tiền',
                'actions.withdraw': 'Rút Tiền',
                'actions.transfer': 'Chuyển Khoản',
                'actions.buy': 'Mua',
                'actions.sell': 'Bán',
                'actions.exchange': 'Trao Đổi',
                
                // Market
                'market.title': 'Tổng Quan Thị Trường',
                'market.trending': 'Xu Hướng',
                'market.gainers': 'Tăng Mạnh Nhất',
                'market.losers': 'Giảm Mạnh Nhất',
                'market.volume': 'Khối Lượng',
                'market.market_cap': 'Vốn Hóa',
                
                // Perpetuals Trading
                'perpetuals.title': 'Giao Dịch Hợp Đồng Vĩnh Viễn',
                'perpetuals.question': 'Giá BTC sẽ tăng hay giảm?',
                'perpetuals.up': 'Tăng',
                'perpetuals.down': 'Giảm',
                'perpetuals.trade_amount': 'Số Tiền Giao Dịch',
                'perpetuals.leverage': 'Đòn Bẩy',
                'perpetuals.my_trades': 'Giao Dịch Của Tôi',
                'perpetuals.trade_now': 'Giao Dịch Ngay',
                'perpetuals.pnl': 'Lãi/Lỗ',
                
                // Transactions
                'transactions.title': 'Giao Dịch Gần Đây',
                'transactions.all': 'Tất Cả Giao Dịch',
                'transactions.pending': 'Đang Chờ',
                'transactions.completed': 'Hoàn Thành',
                'transactions.type.deposit': 'Nạp Tiền',
                'transactions.type.withdrawal': 'Rút Tiền',
                'transactions.type.transfer': 'Chuyển Khoản',
                'transactions.type.trade': 'Giao Dịch',
                
                // Common
                'common.loading': 'Đang Tải...',
                'common.error': 'Lỗi',
                'common.success': 'Thành Công',
                'common.confirm': 'Xác Nhận',
                'common.cancel': 'Hủy',
                'common.save': 'Lưu',
                'common.back': 'Quay Lại',
                'common.next': 'Tiếp Theo',
                'common.amount': 'Số Tiền',
                'common.total': 'Tổng Cộng',
                'common.balance': 'Số Dư',
                'common.available': 'Khả Dụng',
            }
        };
    }

    /**
     * Get translation for a key
     * @param {string} key - Translation key
     * @param {Object} params - Parameters for interpolation
     * @returns {string} Translated text
     */
    t(key, params = {}) {
        try {
            let translation = this.translations[this.currentLanguage]?.[key] || 
                           this.translations[this.fallbackLanguage]?.[key] || 
                           key;
            
            // Simple parameter interpolation
            Object.keys(params).forEach(param => {
                translation = translation.replace(new RegExp(`{${param}}`, 'g'), params[param]);
            });
            
            return translation;
        } catch (error) {
            console.warn('Translation error for key:', key, error);
            return key;
        }
    }

    /**
     * Set current language
     * @param {string} lang - Language code (en, th, zh, km, ko, id, ja, vi)
     */
    setLanguage(lang) {
        if (this.translations[lang]) {
            this.currentLanguage = lang;
            // Save user preference
            localStorage.setItem('doglc-wallet-language', lang);
            this.updateUITexts();
            console.log(`🌐 Language changed to: ${lang}`);
        } else {
            console.warn(`Language ${lang} not supported`);
        }
    }

    /**
     * Get current language
     * @returns {string} Current language code
     */
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    /**
     * Get supported languages
     * @returns {Array} Array of supported language objects
     */
    getSupportedLanguages() {
        return [
            { code: 'en', name: 'English', nativeName: 'English' },
            { code: 'th', name: 'Thai', nativeName: 'ไทย' },
            { code: 'zh', name: 'Chinese', nativeName: '中文' },
            { code: 'km', name: 'Khmer', nativeName: 'ខ្មែរ' },
            { code: 'ko', name: 'Korean', nativeName: '한국어' },
            { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia' },
            { code: 'ja', name: 'Japanese', nativeName: '日本語' },
            { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt' }
        ];
    }

    /**
     * Update all UI texts with current language
     */
    updateUITexts() {
        // Update elements with data-i18n attribute
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.t(key);
            
            if (element.tagName.toLowerCase() === 'input' && element.type === 'text') {
                element.placeholder = translation;
            } else {
                element.textContent = translation;
            }
        });

        // Update page title
        const titleKey = document.querySelector('title')?.getAttribute('data-i18n');
        if (titleKey) {
            document.title = this.t(titleKey);
        }
    }

    /**
     * Initialize i18n for the application
     */
    init() {
        // Always default to English unless user has explicitly chosen another language
        const savedLang = localStorage.getItem('doglc-wallet-language');
        
        if (savedLang && this.translations[savedLang]) {
            this.currentLanguage = savedLang;
        } else {
            // Force default to English
            this.currentLanguage = 'en';
        }

        // Update UI on initialization
        this.updateUITexts();
        
        console.log(`🌐 I18n initialized with language: ${this.currentLanguage}`);
    }

    /**
     * Format number based on current language
     * @param {number} number - Number to format
     * @param {Object} options - Formatting options
     * @returns {string} Formatted number
     */
    formatNumber(number, options = {}) {
        const localeMap = {
            en: 'en-US',
            th: 'th-TH',
            zh: 'zh-CN',
            km: 'km-KH',
            ko: 'ko-KR',
            id: 'id-ID',
            ja: 'ja-JP',
            vi: 'vi-VN'
        };
        
        const locale = localeMap[this.currentLanguage] || 'en-US';
        return new Intl.NumberFormat(locale, options).format(number);
    }

    /**
     * Format currency based on current language
     * @param {number} amount - Amount to format
     * @param {string} currency - Currency code
     * @returns {string} Formatted currency
     */
    formatCurrency(amount, currency = 'USD') {
        return this.formatNumber(amount, {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }
}

// Export for global use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = I18nManager;
} else {
    window.I18nManager = I18nManager;
}