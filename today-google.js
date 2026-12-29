window.MuroTodayWork = (() => {
  const key = 'muro-today-work-v1:'+window.muroUser.id;
  const format = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'});
  const day = () => format.format(new Date());
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.date === day()) return saved;
    } catch {}
    return {date:day(),latest:'',people:{}};
  }
  function write(state) {
    try {
      localStorage.setItem(key,JSON.stringify(state));
      return true;
    } catch { return false; }
  }
  function arrival(person,name) {
    const state = read();
    const previous = Object.hasOwn(state.people,person) ? state.people[person] : {};
    state.people = {...state.people,[person]:{...previous,name,arrived:true}};
    state.latest = person;
    return write(state);
  }
  function updateCompletion(rows) {
    const state = read();
    const people = {...state.people};
    for (const [id,entry] of Object.entries(people)) {
      if ('completed' in entry) people[id] = {...entry,completed:false};
    }
    for (const {person,name,done} of rows) {
      if (!person) continue;
      const previous = Object.hasOwn(people,person) ? people[person] : {};
      people[person] = {...previous,name,completed:done};
    }
    if (JSON.stringify(people) === JSON.stringify(state.people)) return true;
    return write({...state,people});
  }
  return {read,arrival,updateCompletion};
})();
