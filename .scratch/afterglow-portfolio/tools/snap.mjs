import { chromium as pw } from 'playwright'
export async function browser(){ return pw.launch({executablePath:'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars']}) }
