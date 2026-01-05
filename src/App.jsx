import React, { useState, useEffect } from 'react';
import {
  Download,
  Users,
  PlusCircle,
  LogIn,
  CheckCircle,
  Eye,
  EyeOff,
  CloudRain,
  Trash2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Skull,
  Cloud,
  Sun,
  CloudDrizzle,
  Filter,
  TrendingUp,
} from 'lucide-react';

const FARMS = {
  PRIMGRADIA: [
    'THOMAS WP',
    'GOOSEN 1',
    'GOOSEN 2',
    'GOOSEN 3',
    'GOOSEN 4',
    'GOOSEN 5',
    'GOOSEN 6',
    'GOOSEN 7',
    'VLAK 1',
    'VLAK 2',
    'VLAK 3',
    'VLAK 4',
    'MUURKAMP',
    'DONKIE 1',
    'DONKIE 2',
    'DONKIE 3',
    'DONKIE 4',
    'GROOT VLEI',
    'KOEI KAMP',
    'PLANTASIE 1',
    'PLANTASIE 2',
    'PLANTASIE 3',
    'PLANTASIE 4',
    'PLANTASIE 5',
    'BULTKAMP',
    'FUSIN',
    'SANDLAND 1',
    'SANDLAND 2',
    'SANDLAND 3',
    'LANG VLEI',
    'THOMAS DAM',
    'BERGKAMP 1',
    'BERGKAMP 2',
    'BERGKAMP 3',
    'BERGKAMP 4',
    'BERGKAMP 5',
    'BERGKAMP 6',
    'QUARRIE KAMP 1',
    'QUARRIE KAMP 2',
    'QUARRIE KAMP 3',
    'QUARRIE KAMP 4',
    'QUARRIE KAMP 5',
    'QUARRIE KAMP 6',
    'FONTEIN KAMP',
    'STROOIS KAMP 1',
    'STROOIS KAMP 2',
    'STROOIS KAMP 3',
    'STROOIS KAMP 4',
    'QUARRIELAND',
    'BERGLAND 1',
    'BERGLAND 2',
    'BERGLAND 3',
    'BERGLAND 4',
    'YARDLEY 1',
    'YARDLEY 2',
    'YARDLEY 3',
  ],
  VAALKRANS: [
    'berg bo links',
    'berg mid links',
    'stroois kamp',
    'blesbok',
    'hoek kamp',
    'onder vlei',
    'berg bo middel',
    'berg mid middel',
    'groot dam',
    'huis koppie',
    'jong lande',
    'middel vlei',
    'berg bo regs',
    'berg mid regs',
    'kool kamp',
    'steen kamp',
    'middel kamp',
    'bo vlei',
  ],
};

const FARM_COORDS = {
  PRIMGRADIA: { lat: -31.56, lon: 26.675 },
  VAALKRANS: { lat: -31.55, lon: 26.68 },
};

const SHEEP_HERDS = [
  'Young ewes',
  'Young rams',
  'Weaned lambs',
  'Mature ewes 1',
  'Mature ewes 2',
  'Dry/Old ewes',
  'Single ewes 1',
  'Single ewes 2',
  'Twin ewes 1',
  'Twin ewes 2',
  'Breeding rams',
  'Member/Sale rams',
];
const CATTLE_HERDS = [
  'Mature Cows 1',
  'Mature Cows 2',
  'Mature Cows 3',
  'Heifers 1-2',
  'Heifers 2-3',
  '2nd calf cows',
  'Calves',
  'Weaner heifers',
  'Dry cows',
  'Bulls',
];

const SPECIES = ['Sheep', 'Cattle'];
const MORTALITY_REASONS = [
  'Disease',
  'Predator',
  'Natural causes',
  'Accident',
  'Unknown',
  'Other',
];

const SHEETS_API_URL =
  'https://script.google.com/macros/s/AKfycbxHVMiT9bT7SsCVxOSqgzjY8E8UJedq15WgLnx-OCI_ybI5CMH9ZK9PgE40KkRmSGjE/exec';

export default function App() {
  const [auth, setAuth] = useState(false);
  const [role, setRole] = useState(null);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [tab, setTab] = useState('dashboard');
  const [entryTab, setEntryTab] = useState('count');
  const [data, setData] = useState({
    moves: [],
    herds: [],
    rain: [],
    tasks: [],
    inventory: {},
    counts: [],
    herdTransfers: [],
    mortalities: [],
    weather: [],
  });
  const [show, setShow] = useState({
    move: false,
    herd: false,
    rain: false,
    task: false,
    count: false,
    herdTransfer: false,
    mortality: false,
  });
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);

  // NEW: Filter states for owner dashboard
  const [selectedCamp, setSelectedCamp] = useState('');
  const [selectedHerd, setSelectedHerd] = useState('');

  const [moveForm, setMoveForm] = useState({
    farm: 'PRIMGRADIA',
    date: new Date().toISOString().split('T')[0],
    from: '',
    to: '',
    herd: '',
    lambs: '',
    ewes: '',
    cows: '',
    calves: '',
    bulls: '',
    notes: '',
  });
  const [herdTransferForm, setHerdTransferForm] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'Sheep',
    fromHerd: '',
    toHerd: '',
    lambs: '',
    ewes: '',
    cows: '',
    calves: '',
    bulls: '',
    notes: '',
  });
  const [rainForm, setRainForm] = useState({
    farm: 'PRIMGRADIA',
    date: new Date().toISOString().split('T')[0],
    meter: '1',
    mm: '',
    notes: '',
  });
  const [taskForm, setTaskForm] = useState({
    farm: 'PRIMGRADIA',
    date: '',
    from: '',
    to: '',
    herd: '',
    inst: '',
    priority: 'Normal',
  });
  const [countForm, setCountForm] = useState({
    farm: 'PRIMGRADIA',
    date: new Date().toISOString().split('T')[0],
    camp: '',
    herd: '',
    lambs: '',
    ewes: '',
    cows: '',
    calves: '',
    bulls: '',
    notes: '',
  });
  const [mortalityForm, setMortalityForm] = useState({
    farm: 'PRIMGRADIA',
    date: new Date().toISOString().split('T')[0],
    species: 'Sheep',
    number: '',
    reason: 'Disease',
    notes: '',
  });

  useEffect(() => {
    const a = localStorage.getItem('auth');
    const r = localStorage.getItem('role');
    const u = localStorage.getItem('user');
    if (a === 'true' && r && u) {
      setAuth(true);
      setRole(r);
      setUser(u);
      loadFromSheets();
      if (r === 'owner') {
        fetchWeatherData();
      }
    }
    [
      'moves',
      'herds',
      'rain',
      'tasks',
      'inventory',
      'counts',
      'herdTransfers',
      'mortalities',
      'weather',
    ].forEach((k) => {
      const v = localStorage.getItem(k);
      if (v) setData((d) => ({ ...d, [k]: JSON.parse(v) }));
    });
  }, []);

  const fetchWeatherData = async () => {
    setLoadingWeather(true);
    try {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      const coord = FARM_COORDS.PRIMGRADIA;
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${
        coord.lat
      }&longitude=${
        coord.lon
      }&daily=weather_code,precipitation_sum&start_date=${
        startDate.toISOString().split('T')[0]
      }&end_date=${
        endDate.toISOString().split('T')[0]
      }&timezone=Africa/Johannesburg`;

      const response = await fetch(url);
      const weatherData = await response.json();

      if (weatherData.daily) {
        const weatherSummary = analyzeWeather(weatherData.daily);
        setWeatherData(weatherSummary);

        const weatherRecord = {
          id: Date.now(),
          farm: 'PRIMGRADIA',
          period: '30days',
          ...weatherSummary,
          fetchedAt: new Date().toISOString(),
        };
        save('weather', [weatherRecord, ...data.weather.slice(0, 99)]);
      }
    } catch (error) {
      console.error('Weather fetch error:', error);
    } finally {
      setLoadingWeather(false);
    }
  };

  const analyzeWeather = (daily) => {
    let sunnyDays = 0;
    let rainyDays = 0;
    let cloudyDays = 0;
    let totalRainfall = 0;

    daily.weather_code.forEach((code, index) => {
      const precip = daily.precipitation_sum[index];

      if (precip > 0) {
        rainyDays++;
        totalRainfall += precip;
      } else if (code <= 1) {
        sunnyDays++;
      } else {
        cloudyDays++;
      }
    });

    return {
      sunnyDays,
      rainyDays,
      cloudyDays,
      totalRainfall: totalRainfall.toFixed(1),
      totalDays: daily.weather_code.length,
    };
  };

  const saveToSheets = async (type, dataItem) => {
    if (SHEETS_API_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE') {
      setSyncStatus('⚠️ Google Sheets not configured');
      setTimeout(() => setSyncStatus(''), 3000);
      return;
    }

    setSyncing(true);
    try {
      await fetch(SHEETS_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'add',
          type: type,
          data: dataItem,
        }),
      });

      setSyncStatus('✓ Synced to Google Sheets');
      setTimeout(() => setSyncStatus(''), 3000);
    } catch (error) {
      console.error('Sync error:', error);
      setSyncStatus('⚠️ Sync failed - saved locally');
      setTimeout(() => setSyncStatus(''), 5000);
    } finally {
      setSyncing(false);
    }
  };

  const loadFromSheets = async () => {
    if (SHEETS_API_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE') {
      return;
    }

    setSyncing(true);
    try {
      const response = await fetch(`${SHEETS_API_URL}?action=load`);
      const sheetData = await response.json();

      if (sheetData) {
        setData(sheetData);
        Object.keys(sheetData).forEach((k) => {
          localStorage.setItem(k, JSON.stringify(sheetData[k]));
        });
        setSyncStatus('✓ Loaded from Google Sheets');
        setTimeout(() => setSyncStatus(''), 3000);
      }
    } catch (error) {
      console.error('Load error:', error);
      setSyncStatus('Using local data');
      setTimeout(() => setSyncStatus(''), 3000);
    } finally {
      setSyncing(false);
    }
  };

  const save = (key, val) => {
    setData((prev) => ({ ...prev, [key]: val }));
    localStorage.setItem(key, JSON.stringify(val));
  };

  const login = (e) => {
    e.preventDefault();

    // Define users with roles
    const users = {
      farm123: { password: 'nkabi123', role: 'worker' },
      sarah: { password: 'worker456', role: 'worker' },
      mjsjor: { password: 'prim123', role: 'owner' },
      hannelet: { password: 'owner456', role: 'owner' },
    };

    const username = user.toLowerCase();

    if (users[username] && users[username].password === pass) {
      const userRole = users[username].role;
      setAuth(true);
      setRole(userRole);
      localStorage.setItem('auth', true);
      localStorage.setItem('role', userRole);
      localStorage.setItem('user', user);
      loadFromSheets();
      if (userRole === 'owner') {
        fetchWeatherData();
      }
    } else {
      alert('Invalid username or password');
    }
  };

  const logout = () => {
    setAuth(false);
    setRole(null);
    setUser('');
    setPass('');
    localStorage.clear();
  };

  const submitMove = async (e) => {
    e.preventDefault();
    const isSheep = SHEEP_HERDS.includes(moveForm.herd);
    const cats = [];
    if (isSheep) {
      if (moveForm.lambs)
        cats.push({ cat: 'Lambs', count: parseInt(moveForm.lambs) });
      if (moveForm.ewes)
        cats.push({ cat: 'Ewes & Rams', count: parseInt(moveForm.ewes) });
    } else {
      if (moveForm.cows)
        cats.push({ cat: 'Cows', count: parseInt(moveForm.cows) });
      if (moveForm.calves)
        cats.push({ cat: 'Calves', count: parseInt(moveForm.calves) });
      if (moveForm.bulls)
        cats.push({ cat: 'Bulls', count: parseInt(moveForm.bulls) });
    }
    const newMove = {
      id: Date.now(),
      ...moveForm,
      cats,
      count: cats.reduce((s, c) => s + c.count, 0),
      time: new Date().toISOString(),
      by: user,
    };
    save('moves', [newMove, ...data.moves]);
    await saveToSheets('movement', newMove);
    setMoveForm({
      farm: 'PRIMGRADIA',
      date: new Date().toISOString().split('T')[0],
      from: '',
      to: '',
      herd: '',
      lambs: '',
      ewes: '',
      cows: '',
      calves: '',
      bulls: '',
      notes: '',
    });
    setShow({ ...show, move: false });
  };

  const submitHerdTransfer = async (e) => {
    e.preventDefault();
    const isSheep = herdTransferForm.type === 'Sheep';
    const cats = [];
    if (isSheep) {
      if (herdTransferForm.lambs)
        cats.push({ cat: 'Lambs', count: parseInt(herdTransferForm.lambs) });
      if (herdTransferForm.ewes)
        cats.push({
          cat: 'Ewes & Rams',
          count: parseInt(herdTransferForm.ewes),
        });
    } else {
      if (herdTransferForm.cows)
        cats.push({ cat: 'Cows', count: parseInt(herdTransferForm.cows) });
      if (herdTransferForm.calves)
        cats.push({ cat: 'Calves', count: parseInt(herdTransferForm.calves) });
      if (herdTransferForm.bulls)
        cats.push({ cat: 'Bulls', count: parseInt(herdTransferForm.bulls) });
    }
    const totalCount = cats.reduce((s, c) => s + c.count, 0);
    const newTransfer = {
      id: Date.now(),
      ...herdTransferForm,
      cats,
      count: totalCount,
      time: new Date().toISOString(),
      by: user,
    };
    save('herdTransfers', [newTransfer, ...data.herdTransfers]);

    const inv = { ...data.inventory };
    inv[herdTransferForm.fromHerd] =
      (inv[herdTransferForm.fromHerd] || 0) - totalCount;
    inv[herdTransferForm.toHerd] =
      (inv[herdTransferForm.toHerd] || 0) + totalCount;
    save('inventory', inv);

    await saveToSheets('herdTransfer', newTransfer);
    setHerdTransferForm({
      date: new Date().toISOString().split('T')[0],
      type: 'Sheep',
      fromHerd: '',
      toHerd: '',
      lambs: '',
      ewes: '',
      cows: '',
      calves: '',
      bulls: '',
      notes: '',
    });
    setShow({ ...show, herdTransfer: false });
  };

  const submitRain = async (e) => {
    e.preventDefault();
    const newRain = {
      id: Date.now(),
      ...rainForm,
      mm: parseFloat(rainForm.mm),
      time: new Date().toISOString(),
    };
    save('rain', [newRain, ...data.rain]);
    await saveToSheets('rainfall', newRain);
    setRainForm({
      farm: 'PRIMGRADIA',
      date: new Date().toISOString().split('T')[0],
      meter: '1',
      mm: '',
      notes: '',
    });
    setShow({ ...show, rain: false });
  };

  const submitTask = async (e) => {
    e.preventDefault();
    const newTask = {
      id: Date.now(),
      ...taskForm,
      status: 'Pending',
      created: new Date().toISOString(),
    };
    save('tasks', [newTask, ...data.tasks]);
    await saveToSheets('task', newTask);
    setTaskForm({
      farm: 'PRIMGRADIA',
      date: '',
      from: '',
      to: '',
      herd: '',
      inst: '',
      priority: 'Normal',
    });
    setShow({ ...show, task: false });
  };

  const submitCount = async (e) => {
    e.preventDefault();
    const isSheep = SHEEP_HERDS.includes(countForm.herd);
    const cats = [];
    if (isSheep) {
      if (countForm.lambs)
        cats.push({ cat: 'Lambs', count: parseInt(countForm.lambs) });
      if (countForm.ewes)
        cats.push({ cat: 'Ewes & Rams', count: parseInt(countForm.ewes) });
    } else {
      if (countForm.cows)
        cats.push({ cat: 'Cows', count: parseInt(countForm.cows) });
      if (countForm.calves)
        cats.push({ cat: 'Calves', count: parseInt(countForm.calves) });
      if (countForm.bulls)
        cats.push({ cat: 'Bulls', count: parseInt(countForm.bulls) });
    }
    const newCount = {
      id: Date.now(),
      ...countForm,
      cats,
      count: cats.reduce((s, c) => s + c.count, 0),
      time: new Date().toISOString(),
      by: user,
    };
    save('counts', [newCount, ...data.counts]);
    await saveToSheets('count', newCount);
    setCountForm({
      farm: 'PRIMGRADIA',
      date: new Date().toISOString().split('T')[0],
      camp: '',
      herd: '',
      lambs: '',
      ewes: '',
      cows: '',
      calves: '',
      bulls: '',
      notes: '',
    });
    setShow({ ...show, count: false });
  };

  const submitMortality = async (e) => {
    e.preventDefault();
    const newMortality = {
      id: Date.now(),
      ...mortalityForm,
      number: parseInt(mortalityForm.number),
      time: new Date().toISOString(),
      by: user,
    };
    save('mortalities', [newMortality, ...data.mortalities]);
    await saveToSheets('mortality', newMortality);
    setMortalityForm({
      farm: 'PRIMGRADIA',
      date: new Date().toISOString().split('T')[0],
      species: 'Sheep',
      number: '',
      reason: 'Disease',
      notes: '',
    });
    setShow({ ...show, mortality: false });
  };

  const completeTask = async (task) => {
    const updated = data.tasks.map((t) =>
      t.id === task.id
        ? {
            ...t,
            status: 'Completed',
            completedAt: new Date().toISOString(),
            completedBy: user,
          }
        : t
    );
    save('tasks', updated);
    await saveToSheets('taskComplete', {
      ...task,
      status: 'Completed',
      completedAt: new Date().toISOString(),
      completedBy: user,
    });
  };

  const exportCSV = () => {
    let csv =
      'CAMP MOVEMENTS\nDate,Farm,From Camp,To Camp,Herd,Category,Count,Notes,Entered By,Timestamp\n';
    data.moves.forEach((m) =>
      m.cats.forEach(
        (c) =>
          (csv += `${m.date},${m.farm},${m.from},${m.to},${m.herd},${c.cat},${
            c.count
          },"${m.notes || ''}",${m.by},${m.time}\n`)
      )
    );

    csv +=
      '\n\nHERD COUNTS\nDate,Farm,Camp,Herd,Category,Count,Notes,Entered By,Timestamp\n';
    data.counts.forEach((c) =>
      c.cats.forEach(
        (cat) =>
          (csv += `${c.date},${c.farm},${c.camp},${c.herd},${cat.cat},${
            cat.count
          },"${c.notes || ''}",${c.by},${c.time}\n`)
      )
    );

    csv +=
      '\n\nHERD TRANSFERS (Between Herd Types)\nDate,Type,From Herd,To Herd,Category,Count,Notes,Entered By,Timestamp\n';
    data.herdTransfers.forEach((h) =>
      h.cats.forEach(
        (cat) =>
          (csv += `${h.date},${h.type},${h.fromHerd},${h.toHerd},${cat.cat},${
            cat.count
          },"${h.notes || ''}",${h.by},${h.time}\n`)
      )
    );

    csv +=
      '\n\nMORTALITIES\nDate,Farm,Species,Number,Reason,Notes,Entered By,Timestamp\n';
    data.mortalities.forEach(
      (m) =>
        (csv += `${m.date},${m.farm},${m.species},${m.number},${m.reason},"${
          m.notes || ''
        }",${m.by},${m.time}\n`)
    );

    csv += '\n\nRAINFALL\nDate,Farm,Meter,Rainfall (mm),Notes,Timestamp\n';
    data.rain.forEach(
      (r) =>
        (csv += `${r.date},${r.farm},Meter ${r.meter},${r.mm},"${
          r.notes || ''
        }",${r.time}\n`)
    );

    csv +=
      '\n\nTASKS\nCreated Date,Due Date,Farm,From Camp,To Camp,Herd,Priority,Status,Instructions,Completed By,Completed At\n';
    data.tasks.forEach(
      (t) =>
        (csv += `${new Date(t.created).toLocaleDateString()},${t.date},${
          t.farm
        },${t.from},${t.to},${t.herd || ''},${t.priority},${t.status},"${
          t.inst || ''
        }",${t.completedBy || ''},${t.completedAt || ''}\n`)
    );

    if (weatherData) {
      csv += '\n\nWEATHER DATA (Last 30 Days)\n';
      csv += `Sunny Days,Rainy Days,Cloudy Days,Total Rainfall (mm),Total Days\n`;
      csv += `${weatherData.sunnyDays},${weatherData.rainyDays},${weatherData.cloudyDays},${weatherData.totalRainfall},${weatherData.totalDays}\n`;
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `livestock-full-export-${
      new Date().toISOString().split('T')[0]
    }.csv`;
    a.click();
  };

  // UPDATED: Changed from 2 to 3 counts
  const getLatestThree = () => {
    const counts = {};
    [...SHEEP_HERDS, ...CATTLE_HERDS].forEach((h) => {
      const all = [
        ...data.moves.filter((m) => m.herd === h),
        ...data.counts.filter((c) => c.herd === h),
      ]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 3);
      counts[h] = all;
    });
    return counts;
  };

  // NEW: Get camp summary
  const getCampSummary = (camp) => {
    const campCounts = data.counts.filter((c) => c.camp === camp);
    const campMoves = data.moves.filter(
      (m) => m.from === camp || m.to === camp
    );

    const herdsInCamp = {};
    campCounts.forEach((count) => {
      if (!herdsInCamp[count.herd]) {
        herdsInCamp[count.herd] = [];
      }
      herdsInCamp[count.herd].push(count);
    });

    return {
      totalCounts: campCounts.length,
      totalMoves: campMoves.length,
      herdsInCamp: Object.keys(herdsInCamp),
      lastActivity:
        campCounts.length > 0 || campMoves.length > 0
          ? new Date(
              Math.max(
                ...campCounts.map((c) => new Date(c.date)),
                ...campMoves.map((m) => new Date(m.date))
              )
            ).toLocaleDateString()
          : 'No activity',
    };
  };

  // NEW: Get herd details with all counts
  const getHerdDetails = (herd) => {
    const herdCounts = [
      ...data.counts.filter((c) => c.herd === herd),
      ...data.moves.filter((m) => m.herd === herd),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalAnimals = herdCounts.length > 0 ? herdCounts[0].count : 0;
    const camps = [...new Set(herdCounts.map((c) => c.camp || c.from || c.to))];

    return {
      totalAnimals,
      countHistory: herdCounts,
      camps,
      lastCount: herdCounts.length > 0 ? herdCounts[0].date : 'No counts',
    };
  };

  // NEW: Get camps with animals (for worker dashboard)
  const getCampsWithAnimals = () => {
    const campsWithAnimals = {};

    [...FARMS.PRIMGRADIA, ...FARMS.VAALKRANS].forEach((camp) => {
      const recentCounts = data.counts.filter((c) => c.camp === camp);
      if (recentCounts.length > 0) {
        const latestCount = recentCounts.sort(
          (a, b) => new Date(b.date) - new Date(a.date)
        )[0];
        if (latestCount.count > 0) {
          if (!campsWithAnimals[latestCount.farm]) {
            campsWithAnimals[latestCount.farm] = [];
          }
          campsWithAnimals[latestCount.farm].push({
            camp,
            herd: latestCount.herd,
            count: latestCount.count,
            date: latestCount.date,
          });
        }
      }
    });

    return campsWithAnimals;
  };

  // NEW: Get all herds with current counts as tiles
  const getAllHerdTiles = () => {
    const herdTiles = {};

    [...SHEEP_HERDS, ...CATTLE_HERDS].forEach((herd) => {
      const allRecords = [
        ...data.counts.filter((c) => c.herd === herd),
        ...data.moves.filter((m) => m.herd === herd),
      ].sort((a, b) => new Date(b.date) - new Date(a.date));

      if (allRecords.length > 0) {
        herdTiles[herd] = {
          count: allRecords[0].count,
          lastUpdated: allRecords[0].date,
          isSheep: SHEEP_HERDS.includes(herd),
        };
      }
    });

    return herdTiles;
  };

  const getRainfall365 = () => {
    const oneYearAgo = new Date();
    oneYearAgo.setDate(oneYearAgo.getDate() - 365);
    return data.rain
      .filter((r) => new Date(r.date) >= oneYearAgo)
      .reduce((sum, r) => sum + r.mm, 0);
  };

  const getMonthlyRainfall = () => {
    const monthlyData = {};
    data.rain.forEach((r) => {
      const month = r.date.substring(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + r.mm;
    });
    return Object.entries(monthlyData)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-12);
  };

  if (!auth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="text-center mb-8">
            <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Livestock Management</h1>
            <p className="text-gray-600">Sign in</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Username
              </label>
              <input
                type="text"
                value={user}
                onChange={(e) => setUser(e.target.value)}
                className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:border-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  className="w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:border-green-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPass ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
            <button
              onClick={login}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-semibold"
            >
              Sign In
            </button>
            <div className="p-4 bg-gray-50 rounded-xl text-xs">
              <p className="font-semibold mb-2">Demo:</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const latest = getLatestThree();
  const pending = data.tasks.filter((t) => t.status === 'Pending');
  const isOwner = role === 'owner';
  const isSheep = moveForm.herd && SHEEP_HERDS.includes(moveForm.herd);
  const isCountSheep = countForm.herd && SHEEP_HERDS.includes(countForm.herd);
  const isTransferSheep = herdTransferForm.type === 'Sheep';
  const currentTransferHerds =
    herdTransferForm.type === 'Sheep' ? SHEEP_HERDS : CATTLE_HERDS;
  const rainfall365 = getRainfall365();
  const monthlyRainfall = getMonthlyRainfall();
  const maxRain = Math.max(...monthlyRainfall.map((m) => m[1]), 1);

  // NEW: Get data for filters
  const campSummary = selectedCamp ? getCampSummary(selectedCamp) : null;
  const herdDetails = selectedHerd ? getHerdDetails(selectedHerd) : null;
  const campsWithAnimals = getCampsWithAnimals();
  const allHerdTiles = getAllHerdTiles();

  return (
    <div
      className={`min-h-screen ${isOwner ? 'bg-blue-50' : 'bg-green-50'} p-4`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold">
                {isOwner ? 'Farm Owner' : 'Farm Worker'}
              </h1>
              <p className="text-gray-600">Welcome, {user}</p>
              {syncStatus && (
                <div className="flex items-center gap-2 mt-2">
                  {syncing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : null}
                  <span className="text-sm font-medium">{syncStatus}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loadFromSheets}
                disabled={syncing}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`}
                />
                <span className="text-sm">Sync</span>
              </button>
              <button
                onClick={logout}
                className="text-gray-600 flex items-center gap-2"
              >
                <LogIn className="w-5 h-5" />
                Logout
              </button>
            </div>
          </div>

          {SHEETS_API_URL === 'YOUR_GOOGLE_SCRIPT_URL_HERE' && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-yellow-800">
                  Google Sheets not configured
                </p>
                <p className="text-yellow-700">
                  Data is saved locally only. Follow setup instructions to
                  enable Google Sheets sync.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => setTab('dashboard')}
              className={`px-6 py-3 rounded-xl font-semibold ${
                tab === 'dashboard'
                  ? isOwner
                    ? 'bg-blue-600 text-white'
                    : 'bg-green-600 text-white'
                  : 'bg-gray-100'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setTab('entry')}
              className={`px-6 py-3 rounded-xl font-semibold ${
                tab === 'entry'
                  ? isOwner
                    ? 'bg-blue-600 text-white'
                    : 'bg-green-600 text-white'
                  : 'bg-gray-100'
              }`}
            >
              Data Entry
            </button>
            {isOwner && (
              <button
                onClick={() => setTab('planning')}
                className={`px-6 py-3 rounded-xl font-semibold ${
                  tab === 'planning' ? 'bg-blue-600 text-white' : 'bg-gray-100'
                }`}
              >
                Planning
              </button>
            )}
          </div>
        </div>

        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white p-4 rounded-xl shadow">
                <div className="text-sm mb-1">Camp Movements</div>
                <div className="text-3xl font-bold">{data.moves.length}</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow">
                <div className="text-sm mb-1">Herd Transfers</div>
                <div className="text-3xl font-bold">
                  {data.herdTransfers.length}
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow">
                <div className="text-sm mb-1">Herd Counts</div>
                <div className="text-3xl font-bold">{data.counts.length}</div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow">
                <div className="text-sm mb-1">Mortalities</div>
                <div className="text-3xl font-bold text-red-600">
                  {data.mortalities.length}
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl shadow">
                <div className="text-sm mb-1">Tasks</div>
                <div className="text-3xl font-bold">{pending.length}</div>
              </div>
            </div>

            {/* NEW: Owner Dashboard - Camp Filter */}
            {isOwner && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Filter className="w-6 h-6 text-blue-600" />
                  <h2 className="text-2xl font-bold">Camp Summary</h2>
                </div>
                <select
                  value={selectedCamp}
                  onChange={(e) => setSelectedCamp(e.target.value)}
                  className="w-full px-4 py-3 border-2 rounded-xl mb-4"
                >
                  <option value="">Select a camp to view details...</option>
                  <optgroup label="Primgradia">
                    {FARMS.PRIMGRADIA.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Vaalkrans">
                    {FARMS.VAALKRANS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                </select>

                {campSummary && (
                  <div className="grid md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">
                        Total Counts
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        {campSummary.totalCounts}
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">
                        Total Moves
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        {campSummary.totalMoves}
                      </div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">
                        Herds in Camp
                      </div>
                      <div className="text-2xl font-bold text-purple-600">
                        {campSummary.herdsInCamp.length}
                      </div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-sm text-gray-600 mb-1">
                        Last Activity
                      </div>
                      <div className="text-sm font-bold text-orange-600">
                        {campSummary.lastActivity}
                      </div>
                    </div>
                  </div>
                )}

                {selectedCamp &&
                  campSummary &&
                  campSummary.herdsInCamp.length > 0 && (
                    <div className="mt-4">
                      <h3 className="font-bold mb-2">
                        Herds in {selectedCamp}:
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {campSummary.herdsInCamp.map((h) => (
                          <span
                            key={h}
                            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}

            {/* NEW: Owner Dashboard - All Herd Tiles */}
            {isOwner && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <h2 className="text-2xl font-bold">All Herds Overview</h2>
                </div>

                <div className="mb-6">
                  <h3 className="font-bold text-lg mb-3 text-blue-600">
                    Sheep Herds
                  </h3>
                  <div className="grid md:grid-cols-4 gap-4">
                    {SHEEP_HERDS.map((herd) => {
                      const tile = allHerdTiles[herd];
                      return tile ? (
                        <div
                          key={herd}
                          className="bg-blue-50 p-4 rounded-lg border-2 border-blue-200"
                        >
                          <div className="text-sm font-semibold text-gray-700 mb-1">
                            {herd}
                          </div>
                          <div className="text-3xl font-bold text-blue-600">
                            {tile.count}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {tile.lastUpdated}
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-lg mb-3 text-green-600">
                    Cattle Herds
                  </h3>
                  <div className="grid md:grid-cols-4 gap-4">
                    {CATTLE_HERDS.map((herd) => {
                      const tile = allHerdTiles[herd];
                      return tile ? (
                        <div
                          key={herd}
                          className="bg-green-50 p-4 rounded-lg border-2 border-green-200"
                        >
                          <div className="text-sm font-semibold text-gray-700 mb-1">
                            {herd}
                          </div>
                          <div className="text-3xl font-bold text-green-600">
                            {tile.count}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {tile.lastUpdated}
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* NEW: Owner Dashboard - Herd Details Filter */}
            {isOwner && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-6 h-6 text-blue-600" />
                  <h2 className="text-2xl font-bold">Herd Details</h2>
                </div>
                <select
                  value={selectedHerd}
                  onChange={(e) => setSelectedHerd(e.target.value)}
                  className="w-full px-4 py-3 border-2 rounded-xl mb-4"
                >
                  <option value="">Select a herd to view details...</option>
                  <optgroup label="Sheep">
                    {SHEEP_HERDS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Cattle">
                    {CATTLE_HERDS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </optgroup>
                </select>

                {herdDetails && (
                  <div>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">
                          Current Count
                        </div>
                        <div className="text-3xl font-bold text-blue-600">
                          {herdDetails.totalAnimals}
                        </div>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">Camps</div>
                        <div className="text-2xl font-bold text-green-600">
                          {herdDetails.camps.length}
                        </div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-sm text-gray-600 mb-1">
                          Last Count
                        </div>
                        <div className="text-sm font-bold text-purple-600">
                          {herdDetails.lastCount}
                        </div>
                      </div>
                    </div>

                    <h3 className="font-bold mb-2">
                      Recent Activity (Last 10):
                    </h3>
                    <div className="space-y-2">
                      {herdDetails.countHistory
                        .slice(0, 10)
                        .map((record, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-gray-50 rounded-lg flex justify-between items-center"
                          >
                            <div>
                              <span className="font-semibold">
                                {record.date}
                              </span>
                              <span className="text-sm text-gray-600 ml-2">
                                {record.camp || `${record.from} → ${record.to}`}
                              </span>
                            </div>
                            <span className="font-bold text-blue-600">
                              {record.count} animals
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* NEW: Worker Dashboard - Camps with Animals */}
            {!isOwner && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h2 className="text-2xl font-bold mb-6">Camps with Animals</h2>
                {Object.keys(campsWithAnimals).length === 0 ? (
                  <p className="text-center py-8 text-gray-400">
                    No camps with recorded animals yet
                  </p>
                ) : (
                  Object.entries(campsWithAnimals).map(([farm, camps]) => (
                    <div key={farm} className="mb-6">
                      <h3 className="font-bold text-lg mb-3 text-green-600">
                        {farm}
                      </h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        {camps.map((c, idx) => (
                          <div
                            key={idx}
                            className="p-4 border-2 border-green-200 rounded-lg bg-green-50"
                          >
                            <div className="font-bold text-lg">{c.camp}</div>
                            <div className="text-sm text-gray-600">
                              {c.herd}
                            </div>
                            <div className="text-2xl font-bold text-green-600 mt-2">
                              {c.count} animals
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                              Last count: {c.date}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {isOwner && weatherData && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Cloud className="w-8 h-8 text-blue-600" />
                    <div>
                      <h2 className="text-2xl font-bold">
                        Weather Data (Last 30 Days)
                      </h2>
                      <p className="text-sm text-gray-600">
                        Primgradia Farm - Open-Meteo API
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={fetchWeatherData}
                    disabled={loadingWeather}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-100 rounded-lg hover:bg-blue-200 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${
                        loadingWeather ? 'animate-spin' : ''
                      }`}
                    />
                    <span className="text-sm">Refresh</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-yellow-50 p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <Sun className="w-6 h-6 text-yellow-600" />
                      <span className="text-sm font-semibold text-gray-600">
                        Sunny Days
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-yellow-700">
                      {weatherData.sunnyDays}
                    </div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <CloudDrizzle className="w-6 h-6 text-blue-600" />
                      <span className="text-sm font-semibold text-gray-600">
                        Rainy Days
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-blue-700">
                      {weatherData.rainyDays}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">
                      {weatherData.totalRainfall} mm total
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <div className="flex items-center gap-3 mb-2">
                      <Cloud className="w-6 h-6 text-gray-600" />
                      <span className="text-sm font-semibold text-gray-600">
                        Cloudy Days
                      </span>
                    </div>
                    <div className="text-3xl font-bold text-gray-700">
                      {weatherData.cloudyDays}
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-gray-700">
                  <strong>Comparison:</strong> Weather API shows{' '}
                  {weatherData.totalRainfall} mm vs. your rain gauges show{' '}
                  {rainfall365.toFixed(1)} mm (past 365 days)
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="flex items-center gap-3 mb-6">
                <CloudRain className="w-8 h-8 text-blue-600" />
                <div>
                  <h2 className="text-2xl font-bold">Rainfall (Rain Gauges)</h2>
                  <p className="text-sm text-gray-600">
                    Past 365 days:{' '}
                    <strong className="text-blue-600">
                      {rainfall365.toFixed(1)} mm
                    </strong>
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="font-semibold text-sm text-gray-600 mb-3">
                  Monthly Rainfall (Last 12 months)
                </h3>
                {monthlyRainfall.length === 0 ? (
                  <p className="text-center py-8 text-gray-400">
                    No rainfall data yet
                  </p>
                ) : (
                  monthlyRainfall.map(([month, mm]) => (
                    <div key={month} className="flex items-center gap-3">
                      <div className="w-20 text-sm font-medium">{month}</div>
                      <div className="flex-1 bg-gray-100 rounded-full h-6 relative overflow-hidden">
                        <div
                          className="bg-blue-500 h-full rounded-full transition-all"
                          style={{ width: `${(mm / maxRain) * 100}%` }}
                        ></div>
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-white drop-shadow">
                          {mm.toFixed(1)} mm
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* UPDATED: Changed to "Latest 3 Counts" */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h2 className="text-xl font-bold mb-4">
                  Sheep - Latest 3 Counts
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {SHEEP_HERDS.map((h) => {
                    const c = latest[h] || [];
                    return c.length > 0 ? (
                      <div key={h} className="p-3 bg-blue-50 rounded-lg">
                        <div className="font-bold">{h}</div>
                        {c.map((v, i) => (
                          <div key={i} className="text-sm">
                            {v.date}: <strong>{v.count}</strong> animals
                          </div>
                        ))}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h2 className="text-xl font-bold mb-4">
                  Cattle - Latest 3 Counts
                </h2>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {CATTLE_HERDS.map((h) => {
                    const c = latest[h] || [];
                    return c.length > 0 ? (
                      <div key={h} className="p-3 bg-green-50 rounded-lg">
                        <div className="font-bold">{h}</div>
                        {c.map((v, i) => (
                          <div key={i} className="text-sm">
                            {v.date}: <strong>{v.count}</strong> animals
                          </div>
                        ))}
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            </div>

            {!isOwner && pending.length > 0 && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h2 className="text-2xl font-bold mb-6">
                  Your Tasks ({pending.length})
                </h2>
                {pending.map((t) => (
                  <div
                    key={t.id}
                    className="border-2 rounded-xl p-4 mb-4 bg-orange-50"
                  >
                    <div className="flex gap-2 mb-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          t.priority === 'High'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {t.priority}
                      </span>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-orange-100 text-orange-800">
                        Pending
                      </span>
                    </div>
                    <h3 className="text-lg font-bold mt-2">
                      {t.farm}: {t.from} → {t.to}
                    </h3>
                    <p className="text-sm">
                      Herd: {t.herd || 'Not specified'} | Date: {t.date}
                    </p>
                    {t.inst && (
                      <p className="text-sm italic mt-2 text-gray-700">
                        {t.inst}
                      </p>
                    )}
                    <button
                      onClick={() => completeTask(t)}
                      className="w-full bg-green-600 text-white py-3 rounded-lg mt-3 flex items-center justify-center gap-2 font-semibold hover:bg-green-700"
                    >
                      <CheckCircle className="w-5 h-5" />
                      Mark as Complete
                    </button>
                  </div>
                ))}
              </div>
            )}

            {isOwner && (
              <>
                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <h2 className="text-2xl font-bold mb-6">
                    Recent Mortalities
                  </h2>
                  {data.mortalities.length === 0 ? (
                    <p className="text-center py-8 text-gray-400">
                      No mortalities recorded
                    </p>
                  ) : (
                    data.mortalities.slice(0, 10).map((m) => (
                      <div
                        key={m.id}
                        className="p-4 border-2 rounded-xl mb-3 bg-red-50"
                      >
                        <div className="flex items-start gap-3">
                          <Skull className="w-5 h-5 text-red-600 flex-shrink-0 mt-1" />
                          <div className="flex-1">
                            <h4 className="font-bold text-red-900">
                              {m.species}: {m.number} animals
                            </h4>
                            <p className="text-sm text-gray-700">
                              {m.date} | {m.farm}
                            </p>
                            <p className="text-sm">
                              <strong>Reason:</strong> {m.reason}
                            </p>
                            {m.notes && (
                              <p className="text-sm italic mt-1 text-gray-600">
                                {m.notes}
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              Recorded by {m.by}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white rounded-2xl shadow-xl p-6">
                  <h2 className="text-2xl font-bold mb-6">Task Activity</h2>
                  {data.tasks.length === 0 ? (
                    <p className="text-center py-8 text-gray-500">No tasks</p>
                  ) : (
                    data.tasks.slice(0, 5).map((t) => (
                      <div
                        key={t.id}
                        className={`p-4 border-2 rounded-xl mb-3 ${
                          t.status === 'Completed'
                            ? 'bg-green-50'
                            : 'bg-orange-50'
                        }`}
                      >
                        <div className="flex gap-2 mb-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-bold ${
                              t.priority === 'High'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {t.priority}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-bold ${
                              t.status === 'Completed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-orange-100 text-orange-800'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <h4 className="font-bold">
                          {t.farm}: {t.from} → {t.to}
                        </h4>
                        <p className="text-sm">
                          {t.herd || 'No herd specified'} | Due: {t.date}
                        </p>
                        {t.inst && (
                          <p className="text-sm italic mt-1 text-gray-600">
                            {t.inst}
                          </p>
                        )}
                        {t.status === 'Completed' && t.completedAt && (
                          <p className="text-sm text-green-600 mt-2 font-semibold">
                            ✓ Completed by {t.completedBy} on{' '}
                            {new Date(t.completedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-white rounded-2xl p-6">
                  <button
                    onClick={exportCSV}
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Export All Data (CSV)
                  </button>
                  <p className="text-sm text-gray-600 mt-2">
                    Exports all movements, counts, transfers, mortalities,
                    rainfall, tasks, and weather data
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'entry' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6">
              <div className="flex gap-3 mb-6 flex-wrap">
                <button
                  onClick={() => setEntryTab('count')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    entryTab === 'count'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  Herd Count
                </button>
                <button
                  onClick={() => setEntryTab('movements')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    entryTab === 'movements'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  Camp Movements
                </button>
                <button
                  onClick={() => setEntryTab('herd-transfers')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    entryTab === 'herd-transfers'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  Herd Transfers
                </button>
                <button
                  onClick={() => setEntryTab('mortality')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    entryTab === 'mortality'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  Mortalities
                </button>
                <button
                  onClick={() => setEntryTab('rainfall')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    entryTab === 'rainfall'
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  Rainfall
                </button>
              </div>

              {entryTab === 'mortality' &&
                (!show.mortality ? (
                  <button
                    onClick={() => setShow({ ...show, mortality: true })}
                    className="w-full bg-red-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
                  >
                    <Skull className="w-6 h-6" />
                    Log Mortality
                  </button>
                ) : (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Log Mortality</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Record animal deaths and their causes
                    </p>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <select
                          value={mortalityForm.farm}
                          onChange={(e) =>
                            setMortalityForm({
                              ...mortalityForm,
                              farm: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="PRIMGRADIA">Primgradia</option>
                          <option value="VAALKRANS">Vaalkrans</option>
                        </select>
                        <input
                          type="date"
                          value={mortalityForm.date}
                          onChange={(e) =>
                            setMortalityForm({
                              ...mortalityForm,
                              date: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        />
                        <select
                          value={mortalityForm.species}
                          onChange={(e) =>
                            setMortalityForm({
                              ...mortalityForm,
                              species: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          {SPECIES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="1"
                          value={mortalityForm.number}
                          onChange={(e) =>
                            setMortalityForm({
                              ...mortalityForm,
                              number: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                          placeholder="Number of animals"
                        />
                        <select
                          value={mortalityForm.reason}
                          onChange={(e) =>
                            setMortalityForm({
                              ...mortalityForm,
                              reason: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl md:col-span-2"
                        >
                          {MORTALITY_REASONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        value={mortalityForm.notes}
                        onChange={(e) =>
                          setMortalityForm({
                            ...mortalityForm,
                            notes: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 border-2 rounded-xl"
                        rows={3}
                        placeholder="Additional details (optional)..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={submitMortality}
                          disabled={!mortalityForm.number || syncing}
                          className="flex-1 bg-red-600 disabled:bg-gray-400 text-white py-3 rounded-xl font-semibold"
                        >
                          Save Mortality
                        </button>
                        <button
                          onClick={() => setShow({ ...show, mortality: false })}
                          className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {entryTab === 'count' &&
                (!show.count ? (
                  <button
                    onClick={() => setShow({ ...show, count: true })}
                    className="w-full bg-purple-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
                  >
                    <Users className="w-6 h-6" />
                    Count Herd
                  </button>
                ) : (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Herd Count</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Record animal counts for a specific herd in a camp
                    </p>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <select
                          value={countForm.farm}
                          onChange={(e) =>
                            setCountForm({
                              ...countForm,
                              farm: e.target.value,
                              camp: '',
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="PRIMGRADIA">Primgradia</option>
                          <option value="VAALKRANS">Vaalkrans</option>
                        </select>
                        <input
                          type="date"
                          value={countForm.date}
                          onChange={(e) =>
                            setCountForm({ ...countForm, date: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        />
                        <select
                          value={countForm.camp}
                          onChange={(e) =>
                            setCountForm({ ...countForm, camp: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="">Select Camp...</option>
                          {FARMS[countForm.farm].map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={countForm.herd}
                          onChange={(e) =>
                            setCountForm({
                              ...countForm,
                              herd: e.target.value,
                              lambs: '',
                              ewes: '',
                              cows: '',
                              calves: '',
                              bulls: '',
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="">Select Herd...</option>
                          <optgroup label="Sheep">
                            {SHEEP_HERDS.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Cattle">
                            {CATTLE_HERDS.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>
                      {countForm.herd && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <h4 className="font-bold mb-3">
                            Animal Categories (enter counts for applicable
                            categories)
                          </h4>
                          <div className="grid md:grid-cols-3 gap-4">
                            {isCountSheep ? (
                              <>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Lambs
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={countForm.lambs}
                                    onChange={(e) =>
                                      setCountForm({
                                        ...countForm,
                                        lambs: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Ewes & Rams
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={countForm.ewes}
                                    onChange={(e) =>
                                      setCountForm({
                                        ...countForm,
                                        ewes: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                              </>
                            ) : (
                              <>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Cows
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={countForm.cows}
                                    onChange={(e) =>
                                      setCountForm({
                                        ...countForm,
                                        cows: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Calves
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={countForm.calves}
                                    onChange={(e) =>
                                      setCountForm({
                                        ...countForm,
                                        calves: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Bulls
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={countForm.bulls}
                                    onChange={(e) =>
                                      setCountForm({
                                        ...countForm,
                                        bulls: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                      <textarea
                        value={countForm.notes}
                        onChange={(e) =>
                          setCountForm({ ...countForm, notes: e.target.value })
                        }
                        className="w-full px-4 py-3 border-2 rounded-xl"
                        rows={3}
                        placeholder="Notes (optional)..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={submitCount}
                          disabled={
                            !countForm.camp ||
                            !countForm.herd ||
                            (!countForm.lambs &&
                              !countForm.ewes &&
                              !countForm.cows &&
                              !countForm.calves &&
                              !countForm.bulls) ||
                            syncing
                          }
                          className="flex-1 bg-purple-600 disabled:bg-gray-400 text-white py-3 rounded-xl font-semibold"
                        >
                          Save Count
                        </button>
                        <button
                          onClick={() => setShow({ ...show, count: false })}
                          className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {entryTab === 'movements' &&
                (!show.move ? (
                  <button
                    onClick={() => setShow({ ...show, move: true })}
                    className="w-full bg-purple-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
                  >
                    <PlusCircle className="w-6 h-6" />
                    Camp Movement
                  </button>
                ) : (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Camp Movement</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Move animals between camps on the same farm
                    </p>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <select
                          value={moveForm.farm}
                          onChange={(e) =>
                            setMoveForm({
                              ...moveForm,
                              farm: e.target.value,
                              from: '',
                              to: '',
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="PRIMGRADIA">Primgradia</option>
                          <option value="VAALKRANS">Vaalkrans</option>
                        </select>
                        <input
                          type="date"
                          value={moveForm.date}
                          onChange={(e) =>
                            setMoveForm({ ...moveForm, date: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        />
                        <select
                          value={moveForm.from}
                          onChange={(e) =>
                            setMoveForm({ ...moveForm, from: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="">From Camp...</option>
                          {FARMS[moveForm.farm].map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={moveForm.to}
                          onChange={(e) =>
                            setMoveForm({ ...moveForm, to: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="">To Camp...</option>
                          {FARMS[moveForm.farm].map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <select
                          value={moveForm.herd}
                          onChange={(e) =>
                            setMoveForm({
                              ...moveForm,
                              herd: e.target.value,
                              lambs: '',
                              ewes: '',
                              cows: '',
                              calves: '',
                              bulls: '',
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl md:col-span-2"
                        >
                          <option value="">Select Herd...</option>
                          <optgroup label="Sheep">
                            {SHEEP_HERDS.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Cattle">
                            {CATTLE_HERDS.map((h) => (
                              <option key={h} value={h}>
                                {h}
                              </option>
                            ))}
                          </optgroup>
                        </select>
                      </div>
                      {moveForm.herd && (
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <h4 className="font-bold mb-3">
                            Animal Categories (enter counts for applicable
                            categories)
                          </h4>
                          <div className="grid md:grid-cols-3 gap-4">
                            {isSheep ? (
                              <>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Lambs
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={moveForm.lambs}
                                    onChange={(e) =>
                                      setMoveForm({
                                        ...moveForm,
                                        lambs: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Ewes & Rams
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={moveForm.ewes}
                                    onChange={(e) =>
                                      setMoveForm({
                                        ...moveForm,
                                        ewes: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                              </>
                            ) : (
                              <>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Cows
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={moveForm.cows}
                                    onChange={(e) =>
                                      setMoveForm({
                                        ...moveForm,
                                        cows: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Calves
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={moveForm.calves}
                                    onChange={(e) =>
                                      setMoveForm({
                                        ...moveForm,
                                        calves: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Bulls
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={moveForm.bulls}
                                    onChange={(e) =>
                                      setMoveForm({
                                        ...moveForm,
                                        bulls: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                      <textarea
                        value={moveForm.notes}
                        onChange={(e) =>
                          setMoveForm({ ...moveForm, notes: e.target.value })
                        }
                        className="w-full px-4 py-3 border-2 rounded-xl"
                        rows={3}
                        placeholder="Notes (optional)..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={submitMove}
                          disabled={
                            !moveForm.from ||
                            !moveForm.to ||
                            !moveForm.herd ||
                            (!moveForm.lambs &&
                              !moveForm.ewes &&
                              !moveForm.cows &&
                              !moveForm.calves &&
                              !moveForm.bulls) ||
                            syncing
                          }
                          className="flex-1 bg-purple-600 disabled:bg-gray-400 text-white py-3 rounded-xl font-semibold"
                        >
                          Save Movement
                        </button>
                        <button
                          onClick={() => setShow({ ...show, move: false })}
                          className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {entryTab === 'herd-transfers' &&
                (!show.herdTransfer ? (
                  <button
                    onClick={() => setShow({ ...show, herdTransfer: true })}
                    className="w-full bg-purple-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
                  >
                    <ArrowRight className="w-6 h-6" />
                    Herd Transfer
                  </button>
                ) : (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Herd Transfer</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Transfer animals between different herd types (e.g., Lambs
                      to Young ewes)
                    </p>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <input
                          type="date"
                          value={herdTransferForm.date}
                          onChange={(e) =>
                            setHerdTransferForm({
                              ...herdTransferForm,
                              date: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        />
                        <select
                          value={herdTransferForm.type}
                          onChange={(e) =>
                            setHerdTransferForm({
                              ...herdTransferForm,
                              type: e.target.value,
                              fromHerd: '',
                              toHerd: '',
                              lambs: '',
                              ewes: '',
                              cows: '',
                              calves: '',
                              bulls: '',
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="Sheep">Sheep</option>
                          <option value="Cattle">Cattle</option>
                        </select>
                        <select
                          value={herdTransferForm.fromHerd}
                          onChange={(e) =>
                            setHerdTransferForm({
                              ...herdTransferForm,
                              fromHerd: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="">From Herd...</option>
                          {currentTransferHerds.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                        <select
                          value={herdTransferForm.toHerd}
                          onChange={(e) =>
                            setHerdTransferForm({
                              ...herdTransferForm,
                              toHerd: e.target.value,
                            })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="">To Herd...</option>
                          {currentTransferHerds.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>
                      {herdTransferForm.fromHerd && herdTransferForm.toHerd && (
                        <div className="bg-green-50 p-4 rounded-lg">
                          <h4 className="font-bold mb-3">
                            Animal Categories (enter counts for applicable
                            categories)
                          </h4>
                          <div className="grid md:grid-cols-3 gap-4">
                            {isTransferSheep ? (
                              <>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Lambs
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={herdTransferForm.lambs}
                                    onChange={(e) =>
                                      setHerdTransferForm({
                                        ...herdTransferForm,
                                        lambs: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Ewes & Rams
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={herdTransferForm.ewes}
                                    onChange={(e) =>
                                      setHerdTransferForm({
                                        ...herdTransferForm,
                                        ewes: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                              </>
                            ) : (
                              <>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Cows
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={herdTransferForm.cows}
                                    onChange={(e) =>
                                      setHerdTransferForm({
                                        ...herdTransferForm,
                                        cows: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Calves
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={herdTransferForm.calves}
                                    onChange={(e) =>
                                      setHerdTransferForm({
                                        ...herdTransferForm,
                                        calves: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                                <div>
                                  <label className="text-sm font-semibold">
                                    Bulls
                                  </label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={herdTransferForm.bulls}
                                    onChange={(e) =>
                                      setHerdTransferForm({
                                        ...herdTransferForm,
                                        bulls: e.target.value,
                                      })
                                    }
                                    className="w-full px-3 py-2 border-2 rounded-lg"
                                    placeholder="Optional"
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                      <textarea
                        value={herdTransferForm.notes}
                        onChange={(e) =>
                          setHerdTransferForm({
                            ...herdTransferForm,
                            notes: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 border-2 rounded-xl"
                        rows={3}
                        placeholder="Notes (optional)..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={submitHerdTransfer}
                          disabled={
                            !herdTransferForm.fromHerd ||
                            !herdTransferForm.toHerd ||
                            (!herdTransferForm.lambs &&
                              !herdTransferForm.ewes &&
                              !herdTransferForm.cows &&
                              !herdTransferForm.calves &&
                              !herdTransferForm.bulls) ||
                            syncing
                          }
                          className="flex-1 bg-purple-600 disabled:bg-gray-400 text-white py-3 rounded-xl font-semibold"
                        >
                          Save Transfer
                        </button>
                        <button
                          onClick={() =>
                            setShow({ ...show, herdTransfer: false })
                          }
                          className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

              {entryTab === 'rainfall' &&
                (!show.rain ? (
                  <button
                    onClick={() => setShow({ ...show, rain: true })}
                    className="w-full bg-purple-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
                  >
                    <CloudRain className="w-6 h-6" />
                    Rainfall
                  </button>
                ) : (
                  <div>
                    <h3 className="text-2xl font-bold mb-4">Rainfall</h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Record rainfall measurements
                    </p>
                    <div className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <select
                          value={rainForm.farm}
                          onChange={(e) =>
                            setRainForm({ ...rainForm, farm: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="PRIMGRADIA">Primgradia</option>
                          <option value="VAALKRANS">Vaalkrans</option>
                        </select>
                        <input
                          type="date"
                          value={rainForm.date}
                          onChange={(e) =>
                            setRainForm({ ...rainForm, date: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        />
                        <select
                          value={rainForm.meter}
                          onChange={(e) =>
                            setRainForm({ ...rainForm, meter: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                        >
                          <option value="1">Meter 1</option>
                          <option value="2">Meter 2</option>
                          <option value="3">Meter 3</option>
                          <option value="4">Meter 4</option>
                          <option value="5">Meter 5</option>
                        </select>
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={rainForm.mm}
                          onChange={(e) =>
                            setRainForm({ ...rainForm, mm: e.target.value })
                          }
                          className="px-4 py-3 border-2 rounded-xl"
                          placeholder="Rainfall (mm)"
                        />
                      </div>
                      <textarea
                        value={rainForm.notes}
                        onChange={(e) =>
                          setRainForm({ ...rainForm, notes: e.target.value })
                        }
                        className="w-full px-4 py-3 border-2 rounded-xl"
                        rows={3}
                        placeholder="Notes (optional)..."
                      />
                      <div className="flex gap-3">
                        <button
                          onClick={submitRain}
                          disabled={!rainForm.mm || syncing}
                          className="flex-1 bg-purple-600 disabled:bg-gray-400 text-white py-3 rounded-xl font-semibold"
                        >
                          Save Rainfall
                        </button>
                        <button
                          onClick={() => setShow({ ...show, rain: false })}
                          className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {tab === 'planning' && isOwner && (
          <div className="bg-white rounded-2xl p-6">
            {!show.task ? (
              <button
                onClick={() => setShow({ ...show, task: true })}
                className="w-full bg-blue-600 text-white py-4 rounded-xl flex items-center justify-center gap-2"
              >
                <PlusCircle className="w-6 h-6" />
                Create Task
              </button>
            ) : (
              <div>
                <h3 className="text-2xl font-bold mb-4">Create Task</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Assign a movement task to farm workers
                </p>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <select
                      value={taskForm.farm}
                      onChange={(e) =>
                        setTaskForm({
                          ...taskForm,
                          farm: e.target.value,
                          from: '',
                          to: '',
                        })
                      }
                      className="px-4 py-3 border-2 rounded-xl"
                    >
                      <option value="PRIMGRADIA">Primgradia</option>
                      <option value="VAALKRANS">Vaalkrans</option>
                    </select>
                    <input
                      type="date"
                      value={taskForm.date}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, date: e.target.value })
                      }
                      className="px-4 py-3 border-2 rounded-xl"
                      placeholder="Due date"
                    />
                    <select
                      value={taskForm.from}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, from: e.target.value })
                      }
                      className="px-4 py-3 border-2 rounded-xl"
                    >
                      <option value="">From Camp...</option>
                      {FARMS[taskForm.farm].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={taskForm.to}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, to: e.target.value })
                      }
                      className="px-4 py-3 border-2 rounded-xl"
                    >
                      <option value="">To Camp...</option>
                      {FARMS[taskForm.farm].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={taskForm.herd}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, herd: e.target.value })
                      }
                      className="px-4 py-3 border-2 rounded-xl"
                    >
                      <option value="">Select Herd (optional)...</option>
                      <optgroup label="Sheep">
                        {SHEEP_HERDS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Cattle">
                        {CATTLE_HERDS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <select
                      value={taskForm.priority}
                      onChange={(e) =>
                        setTaskForm({ ...taskForm, priority: e.target.value })
                      }
                      className="px-4 py-3 border-2 rounded-xl"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Normal">Normal Priority</option>
                      <option value="High">High Priority</option>
                    </select>
                  </div>
                  <textarea
                    value={taskForm.inst}
                    onChange={(e) =>
                      setTaskForm({ ...taskForm, inst: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 rounded-xl"
                    rows={3}
                    placeholder="Instructions (optional)..."
                  />
                  <div className="flex gap-3">
                    <button
                      onClick={submitTask}
                      disabled={
                        !taskForm.date ||
                        !taskForm.from ||
                        !taskForm.to ||
                        syncing
                      }
                      className="flex-1 bg-blue-600 disabled:bg-gray-400 text-white py-3 rounded-xl font-semibold"
                    >
                      Create Task
                    </button>
                    <button
                      onClick={() => setShow({ ...show, task: false })}
                      className="flex-1 bg-gray-200 py-3 rounded-xl font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-6">
              <h3 className="text-xl font-bold mb-4">All Tasks</h3>
              {data.tasks.length === 0 ? (
                <p className="text-center py-8 text-gray-500">
                  No tasks created yet
                </p>
              ) : (
                data.tasks.map((t) => (
                  <div key={t.id} className="p-4 border-2 rounded-xl mb-3">
                    <div className="flex justify-between">
                      <div className="flex-1">
                        <div className="flex gap-2 mb-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-bold ${
                              t.priority === 'High'
                                ? 'bg-red-100 text-red-800'
                                : t.priority === 'Low'
                                ? 'bg-gray-100'
                                : 'bg-blue-100'
                            }`}
                          >
                            {t.priority}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-bold ${
                              t.status === 'Completed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-orange-100 text-orange-800'
                            }`}
                          >
                            {t.status}
                          </span>
                        </div>
                        <h4 className="font-bold">
                          {t.farm}: {t.from} → {t.to}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Herd: {t.herd || 'Not specified'} | Due: {t.date}
                        </p>
                        {t.inst && (
                          <p className="text-sm italic mt-1 text-gray-600">
                            {t.inst}
                          </p>
                        )}
                        {t.status === 'Completed' && (
                          <p className="text-sm text-green-600 mt-2 font-semibold">
                            ✓ Completed by {t.completedBy} on{' '}
                            {new Date(t.completedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() =>
                          save(
                            'tasks',
                            data.tasks.filter((task) => task.id !== t.id)
                          )
                        }
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
