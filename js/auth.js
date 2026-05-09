// js/auth.js
// Mock Authentication & Subscription System using LocalStorage

const Auth = {
    // Check if user is logged in and subscription is active
    checkAccess: function() {
        const userStr = localStorage.getItem('store_gg_user');
        
        // Allowed paths that don't require auth
        const path = window.location.pathname;
        // If path ends with / or is exactly empty, treat it as public because we will redirect or it is index
        const isPublicPage = path.includes('login.html') || path.includes('pricing.html') || path.includes('landing.html') || path.endsWith('/');

        if (!userStr) {
            if (!isPublicPage) {
                window.location.href = 'landing.html';
            }
            return null;
        }

        const user = JSON.parse(userStr);
        const now = new Date().getTime();
        
        // Check if expired
        if (user.expiresAt && now > user.expiresAt) {
            user.status = 'expired';
            localStorage.setItem('store_gg_user', JSON.stringify(user));
            
            if (!path.includes('pricing.html') && !path.includes('login.html') && !path.includes('landing.html')) {
                // If expired, force them to landing/pricing page
                window.location.href = 'landing.html?expired=true';
            }
        } else {
            // Active
            const isLoginOrRoot = path.includes('login.html') || path.endsWith('/') && !path.includes('.html');
            if (isLoginOrRoot) {
                window.location.href = 'pos.html'; // Redirect logged-in users away from login
            }
        }
        
        return user;
    },

    // Start 3-day trial
    startTrial: function(username) {
        const now = new Date().getTime();
        const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
        
        const user = {
            username: username || 'ShopOwner',
            status: 'trial',
            startedAt: now,
            expiresAt: now + threeDaysMs
        };
        
        localStorage.setItem('store_gg_user', JSON.stringify(user));
        window.location.href = 'pos.html';
    },

    // Login existing user
    login: function(username, password) {
        // Mock checking - accept anything for now to simulate success
        if (!username || !password) {
            alert('กรุณากรอก Username และ Password');
            return;
        }

        let userStr = localStorage.getItem('store_gg_user');
        
        if (userStr) {
            // Already have account in localstorage
            window.location.href = 'pos.html';
        } else {
            // If they login but have no local data, give them a trial just for the demo
            this.startTrial(username);
        }
    },

    // Logout
    logout: function() {
        if(confirm('ต้องการออกจากระบบใช่หรือไม่?')) {
            localStorage.removeItem('store_gg_user');
            window.location.href = 'landing.html';
        }
    },

    // Subscribe (Mock Payment Success)
    subscribe: function(planDays) {
        const userStr = localStorage.getItem('store_gg_user');
        
        // If somehow they reached here without user object, create a dummy one
        let user = userStr ? JSON.parse(userStr) : { username: 'PremiumShop', status: 'expired' };
        
        const now = new Date().getTime();
        
        // If they already have active time, add to it. Otherwise, start from now.
        let baseTime = (user.expiresAt && user.expiresAt > now) ? user.expiresAt : now;
        
        const msToAdd = planDays * 24 * 60 * 60 * 1000;
        
        user.status = 'active';
        user.expiresAt = baseTime + msToAdd;
        
        localStorage.setItem('store_gg_user', JSON.stringify(user));
        
        alert(`✅ ทำรายการสำเร็จ!\nต่ออายุการใช้งานเพิ่ม ${planDays} วัน เรียบร้อยแล้ว\nขอบคุณที่ใช้บริการ Store gg ครับ`);
        window.location.href = 'pos.html';
    },
    
    // Get time remaining in human readable format
    getRemainingTime: function() {
        const userStr = localStorage.getItem('store_gg_user');
        if (!userStr) return null;
        
        const user = JSON.parse(userStr);
        if (!user.expiresAt) return null;
        
        const now = new Date().getTime();
        const diff = user.expiresAt - now;
        
        if (diff <= 0) return 'Expired';
        
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 0) return `${days} วัน`;
        return `${hours} ชั่วโมง`;
    }
};

// Auto-run on page load
Auth.checkAccess();
