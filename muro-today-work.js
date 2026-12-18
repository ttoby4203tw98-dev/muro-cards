window.MuroTodayWork = (() => {
  const key = 'muro-today-work-v1';
  const format = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
  const clock = new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const day = () => format.format(new Date());
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.date === day()) return saved;
    } catch {}
    return {date:day(),latest:'',people:{}};
  }
  function save(person,name,confirmation) {
    const state = read();
    const entry = Object.hasOwn(state.people,person) ? state.people[person] : {};
    state.people = {...state.people,[person]:{
      ...entry,name,
      ...(confirmation ? {confirmed:entry.confirmed || clock.format(new Date())} : {arrived:true})
    }};
    state.latest = person;
    try {
      localStorage.setItem(key,JSON.stringify(state));
      return true;
    } catch { return false; }
  }
  return {
    read,
    arrival:(person,name) => save(person,name,false),
    confirm:(person,name) => save(person,name,true)
  };
})();
