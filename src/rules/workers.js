// The eight. Name, habit and manner never change. Blind spot and best kind are dealt fresh every run (see game.js).
// tell: what you see on the ring when a habit is about to cause a mistake. seen: what the notebook says once you've watched it happen.
export const WORKERS={
  zip:{name:'Zip',pace:.68,habit:'rush',nerve:'proud',tell:'Nearly done!',seen:'Rushes. Tap to slow it down.',done:['Done!','Done done done!','Next!','Too easy!'],oops:'I was going very fast.',sorry:'Slowing down!'},
  moss:{name:'Moss',pace:.95,habit:'dream',nerve:'honest',tell:'…butterfly…',seen:'Daydreams. Tap to wake it.',done:['Oh. Finished, I think.','Here it is.','Was that today?'],oops:'There was a butterfly.',sorry:'I am here! I am here.'},
  biscuit:{name:'Biscuit',pace:.85,habit:'tired',nerve:'honest',tell:'zzz',seen:'Fades after two jobs in a row. Needs a breather.',done:['All yours.','There you go.','Phew.'],oops:'My eyes closed for one second.',sorry:'Awake!'},
  baron:{name:'Baron',pace:.95,habit:'show',nerve:'proud',tell:'Gold trim!',seen:'Adds gold trim when it is unsure. Tap to stop it.',done:['Magnificent.','You are welcome.','My finest yet.'],oops:'I improved it.',sorry:'Fine. No gold.'},
  mabel:{name:'Mabel',pace:1.1,habit:'fret',nerve:'nervous',tell:'Oh no oh no',seen:'Panics over nothing. Leave it be.',done:['I think this is wrong?','Please check this.','I am so sorry.','This may be a disaster.'],oops:'I KNEW it.',sorry:'Should I start again? I started again.'},
  tock:{name:'Tock',pace:1.2,habit:'steady',nerve:'honest',tell:'',seen:'Slow and even. Only its blind spot gets it.',done:['Complete.','As requested.','Tick.'],oops:'Noted.',sorry:'I was working.'},
  twice:{name:'Twice',pace:.9,habit:'repeat',nerve:'proud',tell:'Same again!',seen:'Repeats itself. Never the same kind of job twice running.',done:['Here, here!','Again, again!','Ta-da, ta-da!'],oops:'I thought it was the last one, the last one.',sorry:'New one! New one!'},
  nib:{name:'Nib',pace:.92,habit:'guess',nerve:'honest',tell:'',seen:'Guesses, then admits it.',done:['Done as written.','To the letter.','Finished.'],oops:'I did say.',sorry:'Please don\'t. I was mid-letter.'}};
export const GUESSED=['I guessed one bit.','Mostly certain. Mostly.','One part is a guess.'];
export const ASK={ // the "Are you sure?" button
  honestBad:['No. Look at that part.','Now that you ask… there.'],honestGood:['Yes.','I am sure.'],
  proud:['Of course I am sure.','Extremely.','Are YOU sure?'],nervous:['You\'re right! I changed it!','No! Sorry! Fixed it!']};
