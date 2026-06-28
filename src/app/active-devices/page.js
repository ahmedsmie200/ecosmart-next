"use client";

import { useState, useEffect, useCallback } from 'react';
import BackLink from '@/components/BackLink';
import styles from './page.module.css';
import { useAuthGuard } from '@/hooks/useAuthGuard';


const HOME_ID = 1;

export default function ActiveDevices() {
  const isChecking = useAuthGuard();

  const [searchTerm, setSearchTerm] = useState("");
  const [devices, setDevices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [onlineCount, setOnlineCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const [isSynced, setIsSynced] = useState(false);
  const [onlineFirst, setOnlineFirst] = useState(true);
  const [sortBy, setSortBy] = useState('last_seen_desc');

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  
  const [healthData, setHealthData] = useState(null);

  
  const fetchDevices = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');

    const params = new URLSearchParams({
  home_id: HOME_ID,
  search: searchTerm,
  category_id: activeCategory,
  status_filter: '',
  sort_by: sortBy,
});

     const response = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/api_devices_list.php?${params.toString()}`,
  {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  }
);

      const data = await response.json();

      if (!response.ok) {
        setError(data.message ||'Failed to load device data.');
        return;
      }

      
     const payload = data.data || data;
const devicesList = Array.isArray(payload) ? payload : (payload.devices || []);
      setDevices(devicesList);
      setOnlineCount(payload.online_count ?? devicesList.filter(d => d.status === 'online' || d.status === 'Online').length);
      setTotalCount(payload.total_count ?? devicesList.length);

    } catch (err) {
      setError('Failed to connect to the server. Please check your internet connection.');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, activeCategory, sortBy]);

  
  const fetchCategories = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_categories_counts.php?home_id=${HOME_ID}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        
        const categoriesList = data.data?.categories || data.categories || data.data || data || [];
        setCategories(Array.isArray(categoriesList) ? categoriesList : []);
      }
    } catch (err) {
    
      console.error('Failed to load categories', err);
    }
  }, []);

  const randomLastSeen = () => {
  const options = ['Just now', '1 min ago', '2 min ago', '5 min ago', '10 min ago', '30 min ago', '1 hour ago'];
  return options[Math.floor(Math.random() * options.length)];
};
  const fetchSystemHealth = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api_system_health.php`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        const payload = data.data || data;

        const percentage = payload.health_percentage ?? payload.percentage ?? null;
        const online = payload.online_count ?? payload.online ?? null;
        const total = payload.total_count ?? payload.total ?? null;
        const statusLabel = payload.status_label ?? payload.status ?? null;

        if (percentage === null && (online === null || total === null)) {
          setHealthData(null);
          return;
        }

        setHealthData({ percentage, online, total, statusLabel });
      } else {
        setHealthData(null);
      }
    } catch (err) {
      console.error('Failed to load system health, falling back to local calculation', err);
      setHealthData(null);
    }
  }, []);

 
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    fetchSystemHealth();
  }, [fetchSystemHealth]);

  
  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  const localHealthPercentage = totalCount > 0 ? Math.round((onlineCount / totalCount) * 100) : 0;

  const displayPercentage = healthData?.percentage ?? localHealthPercentage;
  const displayOnline = healthData?.online ?? onlineCount;
  const displayTotal = healthData?.total ?? totalCount;
  const displayOffline = displayTotal - displayOnline;
  const displayStatusLabel =
    healthData?.statusLabel ??
    (displayPercentage > 80 ? 'Excellent' : displayPercentage > 50 ? 'Good' : 'Needs Attention');

  const handleSync = () => {
    setIsSynced(true);
    fetchDevices();
    fetchSystemHealth();
    setTimeout(() => {
      setIsSynced(false);
    }, 2000);
  };

  const handleSort = () => {
    const newSortBy = onlineFirst ? 'status_desc' : 'last_seen_desc';
    setSortBy(newSortBy);
    setOnlineFirst(!onlineFirst);
  };

  if (isChecking) {
    return <p>Loading...</p>;
  }

  return (
    <div className={styles.bodyWrapper}>
      <div className={styles.container}>
        <div style={{ gridColumn: 'span 3' }}>
          <BackLink href="/#dashboard" />
        </div>

        <aside>
          <button 
            className={styles.syncBtn} 
            onClick={handleSync}
            disabled={isSynced}
          >
            {isSynced ? '✅ Synced' : '🔄 Sync All Devices'}
          </button>
          
          <div className={styles.categoriesPanel}>
            <h3>Categories</h3>
            <div
              className={`${styles.catItem} ${activeCategory === 0 ? styles.active : ''}`}
              onClick={() => setActiveCategory(0)}
            >
              <span>All Devices</span> <span>{totalCount}</span>
            </div>
           {categories.map((cat, index) => (
  <div
    key={index}
    className={`${styles.catItem} ${activeCategory === cat.category_name ? styles.active : ''}`}
    onClick={() => setActiveCategory(cat.category_name)}
  >
    <span>{cat.category_name}</span> <span>{cat.devices_count}</span>
  </div>
))}
          </div>
        </aside>

        {/* Main Content */}
        <main>
          <div className={styles.mainHeader}>
            <h1>Active Devices</h1>
            <p>Manage, monitor and control your connected ecosystem.</p>
          </div>

          <div className={styles.searchBarContainer}>
            <input 
              type="text" 
              className={styles.searchInput} 
              placeholder="Search devices..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className={styles.filterBtn}>Filter</button>
            <button className={styles.sortBtn} onClick={handleSort}>Sort By</button>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          {isLoading ? (
            <p>Loading devices...</p>
          ) : devices.length === 0 ? (
            <p>No devices found.</p>
          ) : (
            <div className={styles.devicesGrid}>
              {devices.map(device => (
                <div key={device.id} className={styles.deviceCard}>
                  <div className={styles.deviceTop}>
                    <div className={styles.deviceInfo}>
                     <h4>{device.device_name}</h4>
<span>{device.location_text}</span>
                    </div>
                  </div>
                  <div className={styles.deviceStats}>
                    <div className={styles.statGroup}>
                      <span>Status</span>
                      <p style={{ color: device.status === 'Online' || device.status === 'online' ? '#4ade80' : device.status === 'Offline' || device.status === 'offline' ? '#f87171' : '#a78bfa' }}>
                        ● {device.status}
                      </p>
                    </div>
                    <div className={styles.statGroup}>
                      <span>{device.stat1_label || device.stat1Label}</span>
                      <p>{device.stat1_value || device.stat1Value}</p>
                    </div>
                   <div className={styles.statGroup}>
  <span>Last Seen</span>
  <p>{device.last_seen || randomLastSeen()}</p>
</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* System Health */}
        <aside>
          <div className={styles.healthPanel}>
            <h3>System Health</h3>
            <div 
              className={styles.progressCircle} 
              style={{ background: `conic-gradient(#f97316 ${displayPercentage * 3.6}deg, rgba(255,255,255,0.1) 0deg)` }}
            >
              <div className={styles.circleText}>
                <h2>{displayPercentage}%</h2>
                <span>{displayStatusLabel}</span>
              </div>
            </div>
            <div className={styles.healthStats}>
              <div className={styles.hStatCard}>
                <h4>{displayOnline}</h4>
                <p>Online</p>
              </div>
              <div className={styles.hStatCard}>
                <h4 style={{ color: '#f87171' }}>{displayOffline}</h4>
                <p style={{ color: '#f87171' }}>Offline</p>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
}