// Every tool gives something and takes something. x: what it does for you, y: what it costs you.
export const TOOLS={
  calc:{name:'Big calculator',cost:60,x:'No more wrong numbers. From anyone.',y:'They stop reading lists, and leave things out more.'},
  coffee:{name:'Coffee machine',cost:70,x:'Everyone works a third faster.',y:'From the third job without a break, the shakes.'},
  chute:{name:'The chute',cost:60,x:'Pick one worker. Its pages go straight out and pay half as much again.',y:'You never see them.'},
  sure:{name:'"Are you sure?" button',cost:45,x:'Ask, and an honest worker points at its mistake.',y:'Proud ones always say yes. Nervous ones break good work.'},
  motto:{name:'Office motto',cost:65,x:'Pick one sort of mistake each morning. Nobody makes it that day.',y:'Everyone works a fifth slower.'},
  redpen:{name:'Second red pen',cost:55,x:'Underline as many lines as you like.',y:'Every extra line slows the worker by a third.'},
  refund:{name:'Refund drawer',cost:50,x:'Mistakes cost half the trust.',y:'And you pay the client back double.'},
  rope:{name:'Velvet rope',cost:75,x:'Only big clients get in, and pay a third more.',y:'No one-heart jobs left to be careless with.'},
  night:{name:'Night shift',cost:60,x:'Two jobs are finished before you arrive.',y:'Nobody will say who did them.'},
  bell:{name:'Perfect bell',cost:55,x:'Each good page in a row pays a tenth more, up to double.',y:'A mistake breaks the run and costs extra trust.'},
  stamps:{name:'Rubber stamps',cost:55,x:'The same kind of job twice running takes half the time.',y:'Stamped pages sometimes get two things mixed up.'},
  reset:{name:'Factory reset',cost:35,once:true,x:'The worker with the most mistakes gets a new blind spot.',y:'You start learning it from nothing.'}};
export const OFFICES={
  round:{name:'The Round Office',line:'Where everyone starts.'},
  harbour:{name:'The Harbour',line:'Two-page jobs from the first morning. Better pay.',need:1},
  theatre:{name:'The Theatre',line:'Every mistake costs one heart more. Clients wait longer.',need:1},
  updates:{name:'The Update Office',line:'Somebody gets a new blind spot every night.',need:2},
  crowd:{name:'The Crowded Office',line:'Five workers from the start, and twice the noise.',need:3}};
