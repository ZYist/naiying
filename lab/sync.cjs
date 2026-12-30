// Match the three original 96-frame takes with the first inspection chapter.
// Repeat each discrete pose exactly twice. No temporal interpolation.
const {execFileSync}=require('node:child_process')
const ff=(...args)=>execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{cwd:'renders/rig-lab',stdio:'inherit'})
const graph=[
 '[0:v]split=3[s0][s1][s2]',
 ...[0,1,2].map(i=>'[s'+i+']trim=start_frame='+i*96+':end_frame='+(i+1)*96+',setpts=PTS-STARTPTS,scale=576:324:flags=lanczos[x'+i+']'),
 '[x0][x1][x2]xstack=inputs=3:layout=0_0|610_0|1220_0:fill=0x281611,pad=1920:324:62:0:0x281611,settb=1/30,setpts=2*N,fps=30:round=up,tpad=stop_mode=clone:stop=2,trim=end_frame=192[row]',
 '[1:v]trim=end_frame=192,split[top][lower]',
 '[top]crop=1920:118:0:0[bar]',
 '[lower]crop=1920:638:0:164[under]',
 '[bar][row][under]vstack=inputs=3:shortest=1[film]'
].join(';')
ff('-i','stage.mp4','-i','inspection.mp4','-filter_complex',graph,'-map','[film]','-frames:v','192','-c:v','libx264','-preset','veryfast','-threads','3','-crf','15','-pix_fmt','yuv420p','-an','-movflags','+faststart','together.mp4')
ff('-i','together.mp4','-filter_complex','[0:v]select=not(mod(n\\,2)),setpts=N/(15*TB),scale=864:486:flags=lanczos,split[l][r];[l]palettegen=stats_mode=diff[p];[r][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle','-r','15','-loop','0','preview.gif')
