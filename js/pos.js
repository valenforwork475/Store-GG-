// pos.js
// Handles the Point of Sale logic for standalone pos.html

const POS = {
    tables: [],
    activeOrders: {},
    currentTableId: 'takeaway',
    
    get cart() {
        if (!this.activeOrders[this.currentTableId]) {
            this.activeOrders[this.currentTableId] = [];
        }
        return this.activeOrders[this.currentTableId];
    },
    
    set cart(val) {
        this.activeOrders[this.currentTableId] = val;
    },
    
    elements: {
        menuGrid: document.getElementById('pos-menu-grid'),
        cartList: document.getElementById('pos-cart-list'),
        totalItemsDisplay: document.getElementById('pos-total-items'), // Kept for logic
        subtotalDisplay: document.getElementById('pos-subtotal'), // Added for UI
        totalPriceDisplay: document.getElementById('pos-total-price'),
        btnCheckout: document.getElementById('btn-checkout'),
        btnClearCart: document.getElementById('btn-clear-cart'),
        
        // Quick Add Modal
        quickAddModal: document.getElementById('quick-add-modal'),
        closeQuickAddBtn: document.getElementById('close-quick-add-btn'),
        btnSaveQuickAdd: document.getElementById('btn-save-quick-add'),
        qaName: document.getElementById('qa-name'),
        qaPrice: document.getElementById('qa-price'),
        qaCategory: document.getElementById('qa-category'),
        qaImage: document.getElementById('qa-image'),

        // Settings Modal
        btnSettings: document.getElementById('btn-settings'),
        settingsModal: document.getElementById('settings-modal'),
        closeSettingsBtn: document.getElementById('close-settings-btn'),
        settingsLogoUrl: document.getElementById('settings-logo-url'),
        settingsPromptpay: document.getElementById('settings-promptpay'),
        btnSaveSettings: document.getElementById('btn-save-settings'),
        shopLogoImg: document.getElementById('shop-logo-img'),

        // Receipt print elements
        receiptItemsBody: document.getElementById('receipt-items-body'),
        receiptTotal: document.getElementById('receipt-total'),
        receiptDate: document.getElementById('receipt-date'),

        // PromptPay
        paymentModal: document.getElementById('payment-modal'),
        closePaymentBtn: document.getElementById('close-payment-btn'),
        paymentAmountDisplay: document.getElementById('payment-amount'),
        qrcodeContainer: document.getElementById('qrcode-container'),
        btnConfirmPayment: document.getElementById('btn-confirm-payment'),

        // Sales Report & EOD
        btnSalesReport: document.getElementById('btn-sales-report'),
        salesReportModal: document.getElementById('sales-report-modal'),
        closeSalesReportBtn: document.getElementById('close-sales-report-btn'),
        srTotalBills: document.getElementById('sr-total-bills'),
        srTotalSales: document.getElementById('sr-total-sales'),
        srTransactionsList: document.getElementById('sr-transactions-list'),
        srHistoryList: document.getElementById('sr-history-list'),
        btnCloseShift: document.getElementById('btn-close-shift'),

        // Bill History
        btnBillHistory: document.getElementById('btn-bill-history'),
        billHistoryModal: document.getElementById('bill-history-modal'),
        closeBillHistoryBtn: document.getElementById('close-bill-history-btn'),
        bhTransactionsList: document.getElementById('bh-transactions-list'),

        // EOD Print Elements
        eodPrintArea: document.getElementById('eod-print-area'),
        eodDate: document.getElementById('eod-date'),
        eodTotalBills: document.getElementById('eod-total-bills'),
        eodTotalSales: document.getElementById('eod-total-sales'),

        // Table Management
        btnSelectTable: document.getElementById('btn-select-table'),
        currentTableName: document.getElementById('current-table-name'),
        tableModal: document.getElementById('table-modal'),
        closeTableBtn: document.getElementById('close-table-btn'),
        newTableName: document.getElementById('new-table-name'),
        btnAddTable: document.getElementById('btn-add-table'),
        tableGrid: document.getElementById('table-grid'),

        // Table View (Floor Plan)
        btnShowTables: document.getElementById('btn-show-tables'),
        posTablesView: document.getElementById('pos-tables-view')
    },

    init() {
        if (!this.elements.menuGrid) return; // Ensure we are on pos.html

        this.tables = Storage.getTables();
        this.activeOrders = Storage.getActiveOrders();
        
        // Ensure takeaway is present
        if (!this.tables.find(t => t.id === 'takeaway')) {
            this.tables.unshift({ id: 'takeaway', name: 'Takeaway (สั่งกลับบ้าน)' });
        }
        
        this.updateCurrentTableName();

        // Setup Table Listeners
        if (this.elements.btnSelectTable) {
            this.elements.btnSelectTable.addEventListener('click', () => {
                this.renderTableGrid();
                this.elements.tableModal.showModal();
            });
            this.elements.closeTableBtn.addEventListener('click', () => this.elements.tableModal.close());
            this.elements.btnAddTable.addEventListener('click', () => this.addNewTable());
        }

        this.elements.btnCheckout.addEventListener('click', () => this.showPaymentModal());
        this.elements.btnClearCart.addEventListener('click', () => this.clearCart());
        
        // Sidebar Menu Toggle Logic
        const btnMenuToggle = document.getElementById('btn-menu-toggle');
        const navCategories = document.getElementById('nav-categories');
        const navSystem = document.getElementById('nav-system');
        
        if (btnMenuToggle && navCategories && navSystem) {
            btnMenuToggle.addEventListener('click', () => {
                if (navSystem.style.display === 'none') {
                    navCategories.style.display = 'none';
                    navSystem.style.display = 'block';
                } else {
                    navSystem.style.display = 'none';
                    navCategories.style.display = 'block';
                }
            });
        }
        
        // Quick Add Listeners
        this.elements.closeQuickAddBtn.addEventListener('click', () => this.elements.quickAddModal.close());
        // REMOVED: this.elements.btnSaveQuickAdd.addEventListener('click', () => this.addQuickProduct()); (Using onclick in HTML)

        // Payment Modal Listeners
        this.elements.closePaymentBtn.addEventListener('click', () => {
            this.elements.paymentModal.close();
            if (this.qrCodeInstance) {
                this.qrCodeInstance.clear();
            }
        });
        // REMOVED: this.elements.btnConfirmPayment.addEventListener('click', ...) (Using confirmPayment in HTML)

        // Settings Listeners
        this.elements.btnSettings.addEventListener('click', () => {
            this.elements.settingsLogoUrl.value = ''; // Clear file input
            
            const catNames = JSON.parse(localStorage.getItem('beverage_category_names') || '{}');
            document.getElementById('settings-cat-food').value = catNames.Food || '';
            document.getElementById('settings-cat-drink').value = catNames.Drink || '';
            document.getElementById('settings-cat-dessert').value = catNames.Dessert || '';
            document.getElementById('settings-cat-snack').value = catNames.Snack || '';
            document.getElementById('settings-cat-other').value = catNames.Other || '';

            this.elements.settingsPromptpay.value = localStorage.getItem('beverage_promptpay_id') || '';
            this.elements.settingsModal.showModal();
        });
        this.elements.closeSettingsBtn.addEventListener('click', () => this.elements.settingsModal.close());
        this.elements.btnSaveSettings.addEventListener('click', async () => {
            const catNames = {
                Food: document.getElementById('settings-cat-food').value.trim(),
                Drink: document.getElementById('settings-cat-drink').value.trim(),
                Dessert: document.getElementById('settings-cat-dessert').value.trim(),
                Snack: document.getElementById('settings-cat-snack').value.trim(),
                Other: document.getElementById('settings-cat-other').value.trim(),
            };
            localStorage.setItem('beverage_category_names', JSON.stringify(catNames));
            this.updateCategoryNames();

            const ppId = this.elements.settingsPromptpay.value.trim();
            localStorage.setItem('beverage_promptpay_id', ppId);
            
            const fileInput = this.elements.settingsLogoUrl;
            if (fileInput.files && fileInput.files.length > 0) {
                try {
                    const base64Image = await Storage.compressImage(fileInput.files[0], 200, 200);
                    if (base64Image) {
                        localStorage.setItem('beverage_shop_logo', base64Image);
                        if (this.elements.shopLogoImg) {
                            this.elements.shopLogoImg.src = base64Image;
                        }
                    }
                } catch (e) {
                    console.error("Error compressing logo image", e);
                    alert("ไม่สามารถบันทึกรูปภาพได้ กรุณาลองรูปอื่น");
                }
            }
            
            this.elements.settingsModal.close();
        });

        // Initialize Shop Logo from Settings
        const savedLogo = localStorage.getItem('beverage_shop_logo');
        if (savedLogo && this.elements.shopLogoImg) {
            this.elements.shopLogoImg.src = savedLogo;
        }

        // ===== NAVIGATION HELPERS =====
        // Show TABLE MAP view (categories + cart sidebar HIDDEN)
        const showTablesView = () => {
            this.elements.menuGrid.style.display = 'none';
            if (this.elements.posTablesView) this.elements.posTablesView.style.display = 'flex';
            const subNavMenu = document.getElementById('sub-nav-menu');
            const subNavTables = document.getElementById('sub-nav-tables');
            const navCategoryItems = document.getElementById('nav-category-items');
            const cartSidebar = document.getElementById('pos-cart-sidebar');
            if (subNavMenu) subNavMenu.style.display = 'none';
            if (subNavTables) subNavTables.style.display = 'flex';
            if (navCategoryItems) navCategoryItems.style.display = 'none';
            if (cartSidebar) cartSidebar.style.display = 'none'; // HIDE cart
            this.renderTableGrid();
        };

        // Show ORDER ENTRY view (categories + cart sidebar VISIBLE)
        const showMenuView = (cat) => {
            this.elements.menuGrid.style.display = 'grid';
            if (this.elements.posTablesView) this.elements.posTablesView.style.display = 'none';
            const subNavMenu = document.getElementById('sub-nav-menu');
            const subNavTables = document.getElementById('sub-nav-tables');
            const navCategoryItems = document.getElementById('nav-category-items');
            const cartSidebar = document.getElementById('pos-cart-sidebar');
            if (subNavMenu) subNavMenu.style.display = 'flex';
            if (subNavTables) subNavTables.style.display = 'none';
            if (navCategoryItems) navCategoryItems.style.display = 'flex';
            if (cartSidebar) cartSidebar.style.display = 'flex'; // SHOW cart
            this.loadMenu(cat);
        };
        this._showTablesView = showTablesView;
        this._showMenuView = showMenuView;

        // "🪑 โต๊ะ" button in sidebar - go back to table map
        if (this.elements.btnShowTables) {
            this.elements.btnShowTables.addEventListener('click', () => {
                document.querySelectorAll('#nav-categories .nav-item').forEach(n => n.classList.remove('active'));
                this.elements.btnShowTables.classList.add('active');
                showTablesView();
            });
        }

        // Category nav items click
        document.querySelectorAll('#nav-categories .nav-item[data-category]').forEach(item => {
            item.addEventListener('click', (e) => {
                document.querySelectorAll('#nav-categories .nav-item').forEach(n => n.classList.remove('active'));
                e.currentTarget.classList.add('active');
                const cat = e.currentTarget.getAttribute('data-category');
                showMenuView(cat);
            });
        });

        // Dedicated "+ สร้างโต๊ะใหม่" button in table-view header
        // REMOVED duplicate listener since pos.html uses onclick="document.getElementById('add-table-modal').showModal()"

        // Bill History Listeners
        if (this.elements.btnBillHistory) {
            this.elements.btnBillHistory.addEventListener('click', () => {
                this.renderBillHistory();
                this.elements.billHistoryModal.showModal();
            });
        }
        if (this.elements.closeBillHistoryBtn) {
            this.elements.closeBillHistoryBtn.addEventListener('click', () => this.elements.billHistoryModal.close());
        }
        
        // Void Bill Modal Listeners
        const voidReasonSelect = document.getElementById('void-reason-select');
        const voidReasonOther = document.getElementById('void-reason-other-container');
        if (voidReasonSelect) {
            voidReasonSelect.addEventListener('change', (e) => {
                voidReasonOther.style.display = e.target.value === 'อื่นๆ' ? 'block' : 'none';
            });
        }
        const confirmVoidBtn = document.getElementById('btn-confirm-void-bill');
        if (confirmVoidBtn) {
            confirmVoidBtn.addEventListener('click', () => {
                const reasonSelect = voidReasonSelect.value;
                const reason = reasonSelect === 'อื่นๆ' ? document.getElementById('void-reason-other').value : reasonSelect;
                if (this._txToVoid) {
                    this.executeVoidTransaction(this._txToVoid, reason);
                    document.getElementById('void-bill-modal').close();
                }
            });
        }

        // Sales Report Listeners
        this.elements.btnSalesReport.addEventListener('click', () => this.openSalesReportModal());
        this.elements.closeSalesReportBtn.addEventListener('click', () => {
            this.elements.salesReportModal.close();
            this.elements.eodPrintArea.style.display = 'none';
        });
        this.elements.btnCloseShift.addEventListener('click', () => this.closeDayEnd());

        this.loadMenu();
        this.renderCart();
        this.updateCategoryNames();
        
        // Default: show table map on load
        showTablesView();
        if (this.elements.btnShowTables) {
            document.querySelectorAll('#nav-categories .nav-item').forEach(n => n.classList.remove('active'));
            this.elements.btnShowTables.classList.add('active');
        }
    },

    updateCategoryNames() {
        const catNames = JSON.parse(localStorage.getItem('beverage_category_names') || '{}');
        const items = document.querySelectorAll('#nav-category-items .nav-item');
        items.forEach(item => {
            const cat = item.getAttribute('data-category');
            const name = catNames[cat];
            if (name) {
                const span = item.querySelector('span');
                if (span) span.innerText = name;
            }
        });
        
        // Update Quick Add Dropdown if it exists
        const qaCat = document.getElementById('qa-category');
        if (qaCat) {
            Array.from(qaCat.options).forEach(opt => {
                const name = catNames[opt.value];
                if (name) {
                    opt.text = name;
                }
            });
        }
    },

    // --- Table Management Methods ---
    addTableFromButton() {
        // Legacy - now uses modal, kept for compatibility
        document.getElementById('add-table-modal').showModal();
    },

    addTableFromModal() {
        const input = document.getElementById('new-table-name-input');
        const seatsInput = document.getElementById('new-table-seats-input');
        const name = input ? input.value.trim() : '';
        const seats = seatsInput ? parseInt(seatsInput.value) || 4 : 4;
        if (!name) {
            alert('กรุณากรอกชื่อโต๊ะ');
            return;
        }
        this.tables = Storage.getTables();
        const id = 'table_' + Date.now();
        this.tables.push({ id, name, seats });
        Storage.saveTables(this.tables);
        if (input) input.value = '';
        if (seatsInput) seatsInput.value = '';
        document.getElementById('add-table-modal').close();
        this.renderTableGrid();
    },
    updateCurrentTableName() {
        const table = this.tables.find(t => t.id === this.currentTableId);
        if (table && this.elements.currentTableName) {
            this.elements.currentTableName.innerText = table.name;
        }
    },

    renderTableGrid() {
        if (!this.elements.posTablesView) return;
        this.elements.posTablesView.innerHTML = '';
        
        // Refresh tables from storage
        this.tables = Storage.getTables();
        
        // 1. Number Extraction & Sequential Sorting
        const tablesWithNum = this.tables
            .filter(t => t.id !== 'takeaway') // Hide the old default takeaway table if it exists
            .map(t => {
                const match = t.name.match(/\d+/);
                return { ...t, num: match ? parseInt(match[0]) : 999 };
            });
        
        tablesWithNum.sort((a, b) => {
            if (a.isTakeaway && !b.isTakeaway) return -1;
            if (!a.isTakeaway && b.isTakeaway) return 1;
            return a.num - b.num;
        });

        let currentRowDiv = document.createElement('div');
        currentRowDiv.className = 'table-zone-row';
        let prevNum = null;
        let prevIsTakeaway = null;

        tablesWithNum.forEach(table => {
            // 2. Smart Line Break logic (start new row if jump >= 5 or switching to unnumbered)
            if (prevNum !== null) {
                const isJump = (!table.isTakeaway && !prevIsTakeaway) && (table.num - prevNum >= 5) && table.num !== 999;
                const isSwitchToUnnumbered = prevNum < 999 && table.num === 999;
                
                if (isJump || isSwitchToUnnumbered) {
                    this.elements.posTablesView.appendChild(currentRowDiv);
                    currentRowDiv = document.createElement('div');
                    currentRowDiv.className = 'table-zone-row';
                }
            }
            prevNum = table.num;
            prevIsTakeaway = table.isTakeaway;

            const orderItems = this.activeOrders[table.id] || [];
            const hasOrder = orderItems.length > 0;
            const isActive = table.id === this.currentTableId;
            
            // Status determination
            let statusClass = 'status-available';
            if (hasOrder) statusClass = 'status-occupied';
            
            // Shape based on seats count
            const seats = table.seats || 4;
            let shapeClass = 'shape-square'; // default 2-4 seats
            if (seats >= 6) shapeClass = 'shape-rectangle'; // 6+ seats = long table
            if (table.id === 'takeaway') shapeClass = 'shape-square';

            // Calculations for Timer and Bill Total
            const billTotal = orderItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
            let timerHtml = '';
            if (hasOrder) {
                const earliest = Math.min(...orderItems.map(i => i.addedAt || Date.now()));
                const mins = Math.floor((Date.now() - earliest) / 60000);
                timerHtml = `<div class="tc-timer active">⏱️ ${mins}m</div>`;
            } else {
                timerHtml = `<div class="tc-timer">--</div>`;
            }

            // Seat dots: evenly distributed around the card based on seats count
            const seatDotColor = hasOrder ? '#ef4444' : '#94a3b8';
            let seatsHtml = '';
            if (table.id !== 'takeaway') {
                // Distribute dots: top/bottom sides
                const halfSeats = Math.floor(seats / 2);
                const topSeats = Math.ceil(seats / 2);
                for (let i = 0; i < topSeats; i++) {
                    const pct = (i + 1) / (topSeats + 1) * 100;
                    seatsHtml += `<div class="seat-indicator seat-top" style="left:${pct}%; background:${seatDotColor};"></div>`;
                }
                for (let i = 0; i < halfSeats; i++) {
                    const pct = (i + 1) / (halfSeats + 1) * 100;
                    seatsHtml += `<div class="seat-indicator seat-bottom" style="left:${pct}%; background:${seatDotColor};"></div>`;
                }
            }

            const tableCard = document.createElement('div');
            tableCard.className = `table-card ${shapeClass} ${statusClass}`;
            if (isActive) tableCard.classList.add('is-active');
            
            let deleteBtnHtml = '';
            if (!hasOrder) {
                deleteBtnHtml = `<span class="tc-delete delete-table-btn" data-id="${table.id}" style="font-size: 0.8rem; font-weight: normal; padding: 2px 6px; border-radius: 4px; background: rgba(0,0,0,0.5); color: white;">ลบ</span>`;
            }

            let displayNum = table.isTakeaway ? 'TA' : (table.num !== 999 ? table.num : 'T');
            const seatsLabel = !table.isTakeaway ? `<span class="tc-seats">👤 ${seats} ที่นั่ง</span>` : `<span class="tc-seats" style="color: #64748b;">Take away</span>`;

            tableCard.innerHTML = `
                ${seatsHtml}
                ${deleteBtnHtml}
                <div class="tc-number">${displayNum}</div>
                <div class="tc-info">
                    <span class="tc-name">${table.name}</span>
                    ${seatsLabel}
                    ${timerHtml}
                    ${hasOrder ? `<div class="tc-bill">${billTotal.toLocaleString('th-TH')} ฿</div>` : ''}
                </div>
            `;

            tableCard.addEventListener('click', (e) => {
                if (e.target.classList.contains('delete-table-btn')) {
                    e.stopPropagation();
                    const modal = document.getElementById('delete-table-modal');
                    document.getElementById('delete-table-name').innerText = `คุณต้องการลบ "${table.name}" ใช่หรือไม่?`;
                    
                    const confirmBtn = document.getElementById('btn-confirm-delete-table');
                    // Remove previous listeners by cloning
                    const newBtn = confirmBtn.cloneNode(true);
                    confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
                    
                    newBtn.addEventListener('click', () => {
                        this.tables = this.tables.filter(t => t.id !== table.id);
                        Storage.saveTables(this.tables);
                        this.renderTableGrid();
                        modal.close();
                    });
                    
                    modal.showModal();
                } else {
                    this.switchTable(table.id);
                }
            });

            currentRowDiv.appendChild(tableCard);
        });

        this.elements.posTablesView.appendChild(currentRowDiv);
    },

    startTakeawayOrder() {
        this.tables = Storage.getTables();
        
        let qCount = parseInt(localStorage.getItem('beverage_q_count') || '0');
        qCount++;
        
        // Reset queue if it's a new day
        const lastQDate = localStorage.getItem('beverage_q_date');
        const todayStr = new Date().toDateString();
        if (lastQDate !== todayStr) {
            qCount = 1;
            localStorage.setItem('beverage_q_date', todayStr);
        }
        localStorage.setItem('beverage_q_count', qCount.toString());
        
        const qName = 'TA ' + qCount.toString().padStart(3, '0');
        const id = 'queue_' + Date.now();
        
        // Push as a temporary table
        this.tables.push({ id, name: qName, seats: 1, isTakeaway: true });
        Storage.saveTables(this.tables);
        
        this.renderTableGrid();
        this.switchTable(id);
    },

    switchTable(id) {
        this.currentTableId = id;
        this.updateCurrentTableName();
        this.renderCart();
        
        // Show cart sidebar when table is opened
        const cartSidebar = document.getElementById('pos-cart-sidebar');
        if (cartSidebar) cartSidebar.style.display = 'flex';

        // Show categories in sidebar
        const navCategoryItems = document.getElementById('nav-category-items');
        if (navCategoryItems) navCategoryItems.style.display = 'flex';

        // Switch to Food menu automatically when table is selected
        if (this._showMenuView) {
            document.querySelectorAll('#nav-categories .nav-item').forEach(n => n.classList.remove('active'));
            const foodNav = document.querySelector('#nav-categories .nav-item[data-category="Food"]');
            if (foodNav) foodNav.classList.add('active');
            this._showMenuView('Food');
        } else {
            const foodNav = document.querySelector('#nav-categories .nav-item[data-category="Food"]');
            if (foodNav) foodNav.click();
        }
    },

    // Go back to table map from order view
    backToTables() {
        this.currentTableId = null;
        if (this._showTablesView) this._showTablesView();
    },

    // Open Orders / Kitchen modal
    openOrdersModal() {
        const cart = this.cart;
        const tableNameEl = document.getElementById('orders-modal-table-name');
        const listEl = document.getElementById('orders-modal-list');
        const totalEl = document.getElementById('orders-modal-total-price');
        const sendBtn = document.getElementById('btn-send-kitchen');
        const modal = document.getElementById('orders-modal');
        if (!modal || !listEl) return;

        const table = this.tables.find(t => t.id === this.currentTableId);
        if (tableNameEl) tableNameEl.textContent = table ? table.name : 'โต๊ะ';

        let total = 0;
        const pendingCount = cart.filter(i => !i.sentToKitchen).length;

        if (cart.length === 0) {
            listEl.innerHTML = '<p style="text-align:center; color:#94a3b8; padding: 2rem 0;">ยังไม่มีออเดอร์</p>';
        } else {
            listEl.innerHTML = cart.map((item, i) => {
                const subtotal = item.price * item.qty;
                total += subtotal;
                const sent = item.sentToKitchen;
                const rowBg = sent ? '#f0fdf4' : '#fffbeb';
                const badge = sent
                    ? '<span style="background:#bbf7d0; color:#166534; font-size:0.7rem; font-weight:700; padding:0.2rem 0.5rem; border-radius:20px;">✓ ส่งแล้ว</span>'
                    : '<span style="background:#fde68a; color:#92400e; font-size:0.7rem; font-weight:700; padding:0.2rem 0.5rem; border-radius:20px;">⏳ รอส่ง</span>';
                return `
                    <div style="display:flex; align-items:center; justify-content:space-between;
                        padding: 0.7rem 0.8rem; border-radius:10px; margin-bottom:0.4rem;
                        background:${rowBg}; border: 1px solid ${sent ? '#bbf7d0' : '#fde68a'};">
                        <div style="display:flex; align-items:center; gap: 0.6rem; flex:1;">
                            <span style="background:white; border-radius:8px; padding:0.25rem 0.55rem;
                                font-weight:700; font-size:0.9rem; color:#64748b; border:1px solid #e2e8f0;">${item.qty}x</span>
                            <div>
                                <div style="font-weight:600; color:#1f2937; font-size:0.9rem;">${item.name}</div>
                                ${badge}
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:0.5rem; flex-shrink:0;">
                            <span style="color:#64748b; font-size:0.85rem;">${subtotal.toLocaleString('th-TH')} ฿</span>
                            ${!sent ? `<button onclick="POS.removeFromOrder(${i}); POS.openOrdersModal();" style="
                                background:none; border:none; color:#fca5a5; cursor:pointer;
                                font-size:1rem; padding:0; line-height:1;" title="ลบ">&times;</button>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        if (totalEl) totalEl.textContent = total.toLocaleString('th-TH') + ' ฿';
        if (sendBtn) {
            if (pendingCount === 0) {
                sendBtn.textContent = '✓ ส่งครัวแล้วทั้งหมด';
                sendBtn.style.background = '#e2e8f0';
                sendBtn.style.color = '#94a3b8';
                sendBtn.style.boxShadow = 'none';
                sendBtn.disabled = true;
            } else {
                sendBtn.textContent = `🍳 ส่งเข้าครัว (${pendingCount} รายการ)`;
                sendBtn.style.background = 'linear-gradient(135deg, #f97316, #ea580c)';
                sendBtn.style.color = 'white';
                sendBtn.style.boxShadow = '0 4px 14px rgba(249,115,22,0.4)';
                sendBtn.disabled = false;
            }
        }
        modal.showModal();
    },

    // Send pending orders to kitchen
    sendToKitchen() {
        const pending = this.cart.filter(i => !i.sentToKitchen);
        if (pending.length === 0) return;

        // Mark all as sent
        this.cart.forEach(item => { item.sentToKitchen = true; item.sentAt = Date.now(); });
        Storage.saveActiveOrders(this.activeOrders);

        // Print kitchen slip
        const table = this.tables.find(t => t.id === this.currentTableId);
        const tableName = table ? table.name : 'Takeaway';
        const time = new Date().toLocaleTimeString('th-TH');
        const itemRows = pending.map(i => `
            <tr>
                <td style="font-size:1.1rem; padding:4px 0;">${i.qty}x</td>
                <td style="font-size:1.1rem; padding:4px 8px; font-weight:bold;">${i.name}</td>
            </tr>`).join('');

        const kitchenWin = window.open('', '_blank', 'width=320,height=500');
        kitchenWin.document.write(`
            <html><head><title>Kitchen Slip</title>
            <style>
                body { font-family: 'Courier New', monospace; padding: 16px; }
                h2 { text-align:center; font-size:1.4rem; margin:0; }
                .meta { text-align:center; color:#555; font-size:0.9rem; margin-bottom:12px; }
                table { width:100%; border-collapse:collapse; }
                .divider { border-top:2px dashed #000; margin:10px 0; }
                @media print { button { display:none; } }
            </style></head>
            <body>
                <h2>🍳 ครัว</h2>
                <div class="meta">${tableName} | เวลา ${time}</div>
                <div class="divider"></div>
                <table>${itemRows}</table>
                <div class="divider"></div>
                <p style="text-align:center; font-size:0.8rem; color:#777;">ส่งเข้าครัวเมื่อ ${time}</p>
                <button onclick="window.print()" style="width:100%; padding:8px; margin-top:8px; font-size:1rem; cursor:pointer;">พิมพ์</button>
            </body></html>
        `);
        kitchenWin.document.close();
        kitchenWin.focus();
        kitchenWin.print();

        // Refresh & Close
        this.renderTableGrid();
        document.getElementById('orders-modal').close();
        this.backToTables();
    },

    // Remove item from order by index (only if not sent)
    removeFromOrder(index) {
        if (this.cart[index]) {
            this.cart.splice(index, 1);
            Storage.saveActiveOrders(this.activeOrders);
            this.renderCart();
            this.renderTableGrid();
        }
    },

    qrCodeInstance: null,

    generatePromptPayPayload(id, amount) {
        const crc16 = function(data) {
            let crc = 0xFFFF;
            for (let i = 0; i < data.length; i++) {
                crc ^= data.charCodeAt(i) << 8;
                for (let j = 0; j < 8; j++) {
                    if ((crc & 0x8000) > 0) {
                        crc = (crc << 1) ^ 0x1021;
                    } else {
                        crc = crc << 1;
                    }
                }
                crc &= 0xFFFF;
            }
            return crc;
        };

        let target = '';
        const cleanId = id.replace(/[^0-9]/g, '');
        if (cleanId.length >= 13) {
            target = '0213' + cleanId.substring(0, 13);
        } else {
            target = '01130066' + cleanId.substring(1);
        }
        
        let amountStr = amount.toFixed(2);
        let amountLen = amountStr.length.toString().padStart(2, '0');
        
        let payload = [
            '000201',
            '010212',
            '2937',
            '0016A000000677010111',
            target,
            '5802TH',
            '5303764',
            '54' + amountLen + amountStr,
            '6304'
        ].join('');
        
        payload += crc16(payload).toString(16).toUpperCase().padStart(4, '0');
        return payload;
    },

    // Show payment modal with method selection
    showPaymentModal() {
        if (this.cart.length === 0) {
            alert('กรุณาเพิ่มสินค้าลงในตะกร้าก่อนชำระเงิน');
            return;
        }
        let totalPrice = 0;
        this.cart.forEach(item => { totalPrice += item.price * item.qty; });
        this._checkoutTotal = totalPrice;

        // Set amount in modal header
        const amountEl = document.getElementById('payment-amount');
        if (amountEl) amountEl.textContent = totalPrice.toFixed(2);

        // Set table name
        const tableNameEl = document.getElementById('payment-table-name');
        const table = this.tables.find(t => t.id === this.currentTableId);
        if (tableNameEl) tableNameEl.textContent = table ? table.name : 'โต๊ะ';

        // Clear input and focus
        const cashInput = document.getElementById('cash-received');
        if (cashInput) {
            cashInput.value = '';
            document.getElementById('cash-change').textContent = '0.00 ฿';
            setTimeout(() => cashInput.focus(), 200);
        }

        this.elements.paymentModal.showModal();
    },

    // Old method panels logic removed (Simplified UI)
    selectPaymentMethod(method) { },
    backToMethodSelect() { },

    calcChange() {
        const received = parseFloat(document.getElementById('cash-received').value) || 0;
        const change = received - (this._checkoutTotal || 0);
        document.getElementById('cash-change').textContent =
            (change >= 0 ? change : 0).toLocaleString('th-TH', {minimumFractionDigits:2}) + ' ฿';
        document.getElementById('cash-change').style.color = change >= 0 ? '#16a34a' : '#dc2626';
    },

    confirmPayment(method) {
        this.elements.paymentModal.close();
        this.checkout(method);
    },

    openSalesReportModal() {
        this.renderSalesReport();
        this.elements.salesReportModal.showModal();
    },

    renderSalesReport() {
        const transactions = Storage.getTransactions();
        const dailyReports = Storage.getDailyReports();

        let totalSales = 0;
        this.elements.srTransactionsList.innerHTML = '';
        
        if (transactions.length === 0) {
            this.elements.srTransactionsList.innerHTML = '<tr><td colspan="2" style="text-align: center; padding: 1rem; color: #94a3b8;">ยังไม่มีการขายในกะนี้</td></tr>';
            this.elements.srTotalBills.innerText = 0;
        } else {
            // Sort by time descending (newest first)
            const sortedTx = [...transactions].reverse();
            // Filter out voided transactions for the sales report total
            const validTx = sortedTx.filter(t => !t.isVoided);
            
            if (validTx.length === 0) {
                this.elements.srTransactionsList.innerHTML = '<tr><td colspan="2" style="text-align: center; padding: 1rem; color: #94a3b8;">ไม่มีการขายที่สำเร็จในกะนี้</td></tr>';
            } else {
                validTx.forEach(tx => {
                    totalSales += tx.total;
                    const tr = document.createElement('tr');
                    tr.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
                    tr.innerHTML = `
                        <td style="padding: 0.5rem 0; color: #94a3b8;">${new Date(tx.timestamp).toLocaleTimeString('th-TH')}</td>
                        <td style="padding: 0.5rem 0; text-align: right; font-weight: 500;">${tx.total.toFixed(2)} ฿</td>
                    `;
                    this.elements.srTransactionsList.appendChild(tr);
                });
            }
            // Update total bills count using valid transactions only
            this.elements.srTotalBills.innerText = validTx.length;
        }

        this.elements.srTotalSales.innerText = totalSales.toFixed(2);

        // Render History
        this.elements.srHistoryList.innerHTML = '';
        if (dailyReports.length === 0) {
            this.elements.srHistoryList.innerHTML = '<tr><td colspan="3" style="text-align: center; padding: 1rem; color: #94a3b8;">ยังไม่มีประวัติการปิดกะ</td></tr>';
        } else {
            const sortedReports = [...dailyReports].reverse();
            sortedReports.forEach(report => {
                const tr = document.createElement('tr');
                tr.style.borderBottom = '1px solid rgba(255,255,255,0.1)';
                tr.innerHTML = `
                    <td style="padding: 0.5rem 0;">${new Date(report.timestamp).toLocaleDateString('th-TH')} ${new Date(report.timestamp).toLocaleTimeString('th-TH')}</td>
                    <td style="padding: 0.5rem 0; text-align: right;">${report.totalBills}</td>
                    <td style="padding: 0.5rem 0; text-align: right; color: #34d399; font-weight: 500;">${report.totalSales.toFixed(2)} ฿</td>
                `;
                this.elements.srHistoryList.appendChild(tr);
            });
        }
    },

    renderBillHistory() {
        const transactions = Storage.getTransactions();
        
        if (!this.elements.bhTransactionsList) return;
        this.elements.bhTransactionsList.innerHTML = '';
        
        const detailsPane = document.getElementById('bh-transaction-details');
        const actionsPane = document.getElementById('bh-transaction-actions');
        
        // Reset Right Pane
        detailsPane.innerHTML = '<div style="text-align: center; color: #94a3b8; padding-top: 3rem;">กรุณาเลือกบิลทางซ้ายเพื่อดูรายละเอียด</div>';
        actionsPane.style.display = 'none';

        if (transactions.length === 0) {
            this.elements.bhTransactionsList.innerHTML = '<tr><td colspan="2" style="text-align: center; padding: 1rem; color: #94a3b8;">ยังไม่มีประวัติการขายในกะนี้</td></tr>';
        } else {
            const sortedTx = [...transactions].reverse();
            sortedTx.forEach(tx => {
                const tr = document.createElement('tr');
                tr.className = 'bh-tx-row';
                tr.style.borderBottom = '1px solid rgba(0,0,0,0.05)';
                tr.style.cursor = 'pointer';
                
                const isVoid = tx.isVoided;
                const textColor = isVoid ? '#94a3b8' : '#1f2937';
                const totalColor = isVoid ? '#94a3b8' : '#10b981';
                const textStyle = isVoid ? 'text-decoration: line-through;' : '';
                
                tr.innerHTML = `
                    <td style="padding: 0.8rem 1rem;">
                        <div style="color: ${textColor}; font-weight: 500; ${textStyle}">${new Date(tx.timestamp).toLocaleTimeString('th-TH')}</div>
                        <div style="font-size: 0.85rem; color: #64748b; ${textStyle}">${tx.tableName || 'ไม่ระบุโต๊ะ'}</div>
                        ${isVoid ? `<div style="font-size: 0.8rem; color: #ef4444; margin-top: 4px;">ยกเลิก: ${tx.voidReason}</div>` : ''}
                    </td>
                    <td style="padding: 0.8rem 1rem; text-align: right;">
                        <div style="font-weight: 600; color: ${totalColor}; ${textStyle}">${tx.total.toFixed(2)} ฿</div>
                    </td>
                `;
                
                tr.addEventListener('click', () => {
                    // Highlight selected row
                    document.querySelectorAll('.bh-tx-row').forEach(row => {
                        row.style.background = 'transparent';
                        row.style.borderLeft = 'none';
                    });
                    tr.style.background = '#eff6ff';
                    tr.style.borderLeft = '4px solid #3b82f6';
                    
                    // Render details
                    let itemsHtml = '<h4 style="margin: 0 0 1.5rem; color: #1f2937; font-size: 1.1rem; border-bottom: 2px solid #e2e8f0; padding-bottom: 0.5rem;">📝 รายการอาหาร</h4><div style="display: flex; flex-direction: column; gap: 1rem;">';
                    if (tx.items) {
                        tx.items.forEach(item => {
                            itemsHtml += `
                                <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #e2e8f0; padding-bottom: 0.8rem;">
                                    <div>
                                        <div style="color: #1f2937; font-weight: 600; font-size: 1.05rem;">${item.name}</div>
                                        <div style="font-size: 0.9rem; color: #64748b; margin-top: 0.2rem;">${item.qty} x ${item.price.toFixed(2)} ฿</div>
                                    </div>
                                    <div style="font-weight: 700; color: #1f2937; font-size: 1.1rem;">${(item.qty * item.price).toFixed(2)} ฿</div>
                                </div>
                            `;
                        });
                    }
                    itemsHtml += '</div>';
                    detailsPane.innerHTML = itemsHtml;
                    
                    // Render actions
                    if (tx.isVoided) {
                        actionsPane.style.display = 'none'; // Hide void button if already voided
                    } else {
                        document.getElementById('bh-detail-total').innerText = `${tx.total.toFixed(2)} ฿`;
                        actionsPane.style.display = 'flex';
                        
                        const voidBtn = document.getElementById('btn-void-transaction');
                        const newVoidBtn = voidBtn.cloneNode(true);
                        voidBtn.parentNode.replaceChild(newVoidBtn, voidBtn);
                        
                        newVoidBtn.addEventListener('click', () => {
                            this._txToVoid = tx.id;
                            const modal = document.getElementById('void-bill-modal');
                            document.getElementById('void-reason-select').value = 'พนักงานคีย์ผิด';
                            document.getElementById('void-reason-other-container').style.display = 'none';
                            document.getElementById('void-reason-other').value = '';
                            modal.showModal();
                        });
                    }
                });

                this.elements.bhTransactionsList.appendChild(tr);
            });
            
            // Auto-select the first transaction
            if (this.elements.bhTransactionsList.firstChild) {
                this.elements.bhTransactionsList.firstChild.click();
            }
        }
    },

    executeVoidTransaction(txId, reason) {
        const transactions = Storage.getTransactions();
        const tx = transactions.find(t => String(t.id) === String(txId));
        
        if (tx) {
            // Refund Inventory
            const allRecipes = Storage.getRecipes();
            if (tx.items) {
                tx.items.forEach(item => {
                    const recipe = allRecipes.find(r => r.name === item.name);
                    if (recipe && recipe.ingredients) {
                        recipe.ingredients.forEach(ing => {
                            const amountToRefund = parseFloat(ing.used) * item.qty;
                            if (amountToRefund > 0) {
                                Storage.refundIngredientStock(ing.name, amountToRefund);
                            }
                        });
                    }
                });
            }
            // Mark Transaction as voided
            Storage.voidTransaction(txId, reason);
            
            // Re-render both if open
            this.renderBillHistory();
            this.renderSalesReport();
        }
    },

    closeDayEnd() {
        const transactions = Storage.getTransactions().filter(t => !t.isVoided);
        if (transactions.length === 0) {
            alert('ไม่มียอดขายให้ปิดกะ');
            return;
        }

        if (!confirm('ยืนยันการปิดยอดกะวันนี้? รายการบิลทั้งหมดจะถูกบันทึกเป็นประวัติและเริ่มกะใหม่')) {
            return;
        }

        let totalSales = 0;
        transactions.forEach(tx => totalSales += tx.total);

        const report = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            totalBills: transactions.length,
            totalSales: totalSales,
            transactions: transactions // keep a copy of detailed tx if needed later
        };

        Storage.saveDailyReport(report);
        Storage.clearTransactions();

        alert('ปิดกะเรียบร้อยแล้ว!');
        
        // Setup EOD Print Template
        this.elements.eodDate.innerText = new Date(report.timestamp).toLocaleString('th-TH');
        this.elements.eodTotalBills.innerText = report.totalBills;
        this.elements.eodTotalSales.innerText = report.totalSales.toFixed(2);
        
        // Hide Sales Report Modal, Show Print Dialog for EOD
        this.elements.salesReportModal.close();
        
        // Temporary set receipt area to none and eod area to block for printing
        document.getElementById('receipt-print-area').style.display = 'none';
        this.elements.eodPrintArea.style.display = 'block';
        
        window.print();

        // Restore styles
        setTimeout(() => {
            document.getElementById('receipt-print-area').style.display = '';
            this.elements.eodPrintArea.style.display = '';
        }, 1000);
    },

    loadMenu(activeCategory = 'Food') {
        let recipes = Storage.getRecipes();
        this.elements.menuGrid.innerHTML = '';
        
        // 1. Always add the "Quick Add" button first
        const quickAddDiv = document.createElement('div');
        quickAddDiv.className = 'quick-add-btn';
        quickAddDiv.innerHTML = `
            <div style="font-size: 2.5rem; font-weight: 300; margin-bottom: 0.5rem;">+</div>
            <div>เพิ่มสินค้าด่วน</div>
        `;
        quickAddDiv.addEventListener('click', () => {
            if(this.elements.qaName) this.elements.qaName.value = '';
            if(this.elements.qaPrice) this.elements.qaPrice.value = '';
            if(this.elements.qaImage) this.elements.qaImage.value = '';
            // Default to current category
            if(this.elements.qaCategory) this.elements.qaCategory.value = activeCategory;
            this.elements.quickAddModal.showModal();
        });
        this.elements.menuGrid.appendChild(quickAddDiv);

        // Placeholder images for aesthetic
        const placeholders = [
            'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=300&q=80',
            'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=300&q=80',
            'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=300&q=80',
            'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80',
            'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=300&q=80'
        ];

        // Filter by category
        if (activeCategory) {
            recipes = recipes.filter(r => (r.category || 'Food') === activeCategory);
        }

        // 2. Load recipes
        recipes.forEach((recipe, index) => {
            const price = recipe.sellingPrice || 0;
            const imgUrl = recipe.imgUrl;
            
            // Generate Placeholder if no image
            const imageHtml = imgUrl 
                ? `<img src="${imgUrl}" alt="${recipe.name}" class="item-img">`
                : `<div class="item-placeholder">${recipe.name.substring(0, 1)}</div>`;
            
            const itemDiv = document.createElement('div');
            itemDiv.className = 'pos-menu-item';
            itemDiv.innerHTML = `
                <div class="item-img-container">
                    ${imageHtml}
                </div>
                <div class="item-header-row" style="margin-bottom: 0;">
                    <div class="menu-name">${recipe.name}</div>
                    <div class="menu-price">${price.toFixed(2)} ฿</div>
                </div>
            `;
            
            // Add click listener to the whole card
            itemDiv.addEventListener('click', () => {
                this.addToCart(recipe.id, recipe.name, price, imgUrl);
            });

            this.elements.menuGrid.appendChild(itemDiv);
        });
    },

    async addQuickProduct() {
        const name = this.elements.qaName.value.trim();
        const price = parseFloat(this.elements.qaPrice.value);
        const category = this.elements.qaCategory ? this.elements.qaCategory.value : 'Food';
        
        let imgUrl = '';
        if (this.elements.qaImage && this.elements.qaImage.files && this.elements.qaImage.files.length > 0) {
            try {
                imgUrl = await Storage.compressImage(this.elements.qaImage.files[0], 300, 300) || '';
            } catch (e) {
                console.error("Error compressing product image", e);
            }
        }

        if (!name || isNaN(price) || price < 0) {
            alert('กรุณากรอกชื่อสินค้าและราคาให้ถูกต้อง');
            return;
        }

        // Save as a "Simple Recipe" without ingredients
        const quickProduct = {
            id: null,
            name: name,
            category: category,
            imgUrl: imgUrl,
            ingredients: [],
            hiddenCosts: [],
            overheadCosts: [],
            profitMode: 'amount',
            customProfit: 0,
            yieldAmount: 1,
            sellingPrice: price
        };

        Storage.saveRecipe(quickProduct);
        this.elements.quickAddModal.close();
        
        // Refresh menu and keep category active
        const activeItem = document.querySelector('.sidebar-nav .nav-item.active');
        const cat = activeItem ? activeItem.getAttribute('data-category') : 'Food';
        this.loadMenu(cat);
    },

    addToCart(id, name, price, imgUrl = null) {
        const existingItem = this.cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            this.cart.push({ id, name, price, qty: 1, imgUrl, addedAt: Date.now() });
        }
        Storage.saveActiveOrders(this.activeOrders);
        this.renderCart();
    },
    
    decreaseQty(id) {
        const index = this.cart.findIndex(item => item.id === id);
        if (index > -1) {
            if (this.cart[index].qty > 1) {
                this.cart[index].qty -= 1;
            } else {
                this.cart.splice(index, 1);
            }
            Storage.saveActiveOrders(this.activeOrders);
            this.renderCart();
        }
    },
    
    increaseQty(id) {
        const item = this.cart.find(item => item.id === id);
        if (item) {
            item.qty += 1;
            Storage.saveActiveOrders(this.activeOrders);
            this.renderCart();
        }
    },

    clearCart() {
        if (this.cart.length === 0) return;
        if (confirm('ยืนยันการล้างตะกร้า?')) {
            this.cart = [];
            Storage.saveActiveOrders(this.activeOrders);
            this.renderCart();
        }
    },

    renderCart() {
        this.elements.cartList.innerHTML = '';
        let totalQty = 0;
        let totalPrice = 0;

        if (this.cart.length === 0) {
            this.elements.cartList.innerHTML = '<div style="text-align: center; color: var(--text-light); margin-top: 2rem;">ยังไม่มีสินค้าในตะกร้า</div>';
        } else {
            this.cart.forEach((item, index) => {
                const itemTotal = item.price * item.qty;
                totalQty += item.qty;
                totalPrice += itemTotal;
                
                const imgUrl = item.imgUrl;
                const imageHtml = imgUrl 
                    ? `<img src="${imgUrl}" alt="${item.name}" class="cart-item-img">`
                    : `<div class="cart-item-placeholder">${item.name.substring(0, 1)}</div>`;

                const cartItemDiv = document.createElement('div');
                cartItemDiv.className = 'cart-item';
                cartItemDiv.innerHTML = `
                    ${imageHtml}
                    <div class="cart-item-details">
                        <div class="cart-item-name">${item.name}</div>
                        <div class="cart-item-price">${item.price.toFixed(2)} ฿</div>
                    </div>
                    <div class="cart-item-controls">
                        <button class="btn-qty btn-minus" data-id="${item.id}">-</button>
                        <span class="cart-item-qty">${item.qty}</span>
                        <button class="btn-qty btn-plus" data-id="${item.id}">+</button>
                    </div>
                `;
                
                cartItemDiv.querySelector('.btn-minus').addEventListener('click', () => this.decreaseQty(item.id));
                cartItemDiv.querySelector('.btn-plus').addEventListener('click', () => this.increaseQty(item.id));
                
                this.elements.cartList.appendChild(cartItemDiv);
            });
        }

        if(this.elements.totalItemsDisplay) this.elements.totalItemsDisplay.innerText = `${totalQty}`;
        if(this.elements.subtotalDisplay) this.elements.subtotalDisplay.innerText = `${totalPrice.toFixed(2)} ฿`;
        this.elements.totalPriceDisplay.innerText = `${totalPrice.toFixed(2)} ฿`;
    },

    checkout(paymentMethod = 'cash') {
        const payLabels = {
            cash: '💵 เงินสด',
            qr: '📱 QR PromptPay',
            credit: '💳 บัตรเครดิต',
            debit: '🏦 บัตรเดบิต',
        };
        const payLabel = payLabels[paymentMethod] || paymentMethod;

        // Prepare Receipt
        const now = new Date();
        this.elements.receiptDate.innerText = now.toLocaleString('th-TH');
        
        this.elements.receiptItemsBody.innerHTML = '';
        let totalPrice = 0;

        this.cart.forEach(item => {
            const itemTotal = item.price * item.qty;
            totalPrice += itemTotal;
            
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding: 3px 0;">
                    <div>${item.name}</div>
                    <div style="font-size: 0.85em; color: #555;">@${item.price.toFixed(2)}</div>
                </td>
                <td style="text-align: right; padding: 3px 0;">x${item.qty}</td>
                <td style="text-align: right; padding: 3px 0;">${itemTotal.toFixed(2)}</td>
            `;
            this.elements.receiptItemsBody.appendChild(tr);
        });

        this.elements.receiptTotal.innerText = totalPrice.toFixed(2);

        // --- Save Transaction for Sales Report ---
        Storage.saveTransaction({
            id: Date.now().toString(),
            timestamp: now.toISOString(),
            total: totalPrice,
            paymentMethod: paymentMethod,
            paymentLabel: payLabel,
            tableName: this.tables.find(t => t.id === this.currentTableId)?.name || 'Takeaway',
            items: this.cart.map(i => ({ name: i.name, qty: i.qty, price: i.price }))
        });

        // --- Auto Inventory Deduction ---
        let lowStockAlerts = [];
        const allRecipes = Storage.getRecipes();

        this.cart.forEach(item => {
            // Find recipe matching the item name
            const recipe = allRecipes.find(r => r.name === item.name);
            if (recipe && recipe.ingredients) {
                recipe.ingredients.forEach(ing => {
                    const amountToDeduct = parseFloat(ing.used) * item.qty;
                    if (amountToDeduct > 0) {
                        const updatedIng = Storage.deductIngredientStock(ing.name, amountToDeduct);
                        if (updatedIng) {
                            const stock = parseFloat(updatedIng.stockQuantity) || 0;
                            const lowThreshold = (parseFloat(updatedIng.weight) || 100) * 0.2;
                            if (stock <= 0) {
                                lowStockAlerts.push(`⚠️ วัตถุดิบ "${ing.name}" หมดแล้ว (หรือติดลบ)!`);
                            } else if (stock <= lowThreshold) {
                                lowStockAlerts.push(`⚠️ วัตถุดิบ "${ing.name}" ใกล้หมด (เหลือ ${stock.toFixed(1)})`);
                            }
                        }
                    }
                });
            }
        });

        // Show alerts if any
        if (lowStockAlerts.length > 0) {
            // Deduplicate alerts
            const uniqueAlerts = [...new Set(lowStockAlerts)];
            // Use setTimeout so the alert doesn't block the print dialog immediately
            setTimeout(() => {
                alert("ระบบแจ้งเตือนสต็อก:\n\n" + uniqueAlerts.join("\n"));
            }, 500);
        }

        // --- 1. Clear this table's order & UI IMMEDIATELY ---
        this.activeOrders[this.currentTableId] = [];
        Storage.saveActiveOrders(this.activeOrders);
        
        // Auto-delete temporary Takeaway queues
        if (this.currentTableId && this.currentTableId.startsWith('queue_')) {
            this.tables = Storage.getTables().filter(t => t.id !== this.currentTableId);
            Storage.saveTables(this.tables);
        }
        
        this.renderCart();
        this.backToTables();

        // --- 2. Setup Print UI ---
        // Hide EOD if any, ensure receipt shows
        if (this.elements.eodPrintArea) this.elements.eodPrintArea.style.display = 'none';
        document.getElementById('receipt-print-area').style.display = 'block';

        // --- 3. Trigger Print (Small delay to allow UI to render first) ---
        setTimeout(() => {
            window.print();
            
            // Restore display styles after print dialog is handled
            setTimeout(() => {
                document.getElementById('receipt-print-area').style.display = '';
                if (this.elements.eodPrintArea) this.elements.eodPrintArea.style.display = '';
            }, 1000);
        }, 100);
    }
};

// Initialize POS when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    POS.init();
});
