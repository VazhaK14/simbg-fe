<script setup lang="ts">
import { nextTick,onBeforeUnmount,onMounted,ref,watch } from 'vue'
import { BarController,BarElement,CategoryScale,Chart,Legend,LinearScale,LineController,LineElement,PointElement,Tooltip } from 'chart.js'
import { ambilStatistik } from '../api/api'
import { getErrorMessage } from '@/lib/errorHandler'
import KeadaanLayar from '@/components/elements/KeadaanLayar.vue'
import KepalaHalaman from '@/components/elements/KepalaHalaman.vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Input } from '@/components/ui/input'
import { Table,TableHeader,TableBody,TableRow,TableHead,TableCell } from '@/components/ui/table'
import { rupiah } from '../utils/format'
import TombolKembali from '../components/TombolKembali.vue'

Chart.register(BarController,BarElement,CategoryScale,LinearScale,Legend,LineController,LineElement,PointElement,Tooltip)
const periode=ref<'BULANAN'|'KUARTAL'>('BULANAN'),tahun=ref(new Date().getFullYear())
const data=ref<{label:string;jumlahMenu:number;rataRataBiaya:number|null}[]>(),pending=ref(true),error=ref(''),validation=ref(''),canvas=ref<HTMLCanvasElement|null>(null)
let chart:Chart|null=null
function draw(){chart?.destroy();if(!canvas.value||!data.value)return;chart=new Chart(canvas.value,{type:'bar',data:{labels:data.value.map(x=>x.label),datasets:[{type:'bar',label:'Jumlah Menu',data:data.value.map(x=>x.jumlahMenu),backgroundColor:'#64748b',yAxisID:'y'},{type:'line',label:'Rata-rata Biaya',data:data.value.map(x=>x.rataRataBiaya),borderColor:'#0f766e',backgroundColor:'transparent',spanGaps:false,yAxisID:'y1'}]},options:{responsive:true,maintainAspectRatio:false,scales:{y:{beginAtZero:true,title:{display:true,text:'Jumlah menu'}},y1:{beginAtZero:true,position:'right',grid:{drawOnChartArea:false},title:{display:true,text:'Biaya rata-rata (Rp)'}}},plugins:{legend:{position:'bottom'}}}})}
async function muat(){if(!Number.isInteger(tahun.value)||tahun.value<2000||tahun.value>2100){validation.value='Tahun harus antara 2000 dan 2100.';return}validation.value='';pending.value=true;error.value='';try{data.value=await ambilStatistik({periode:periode.value,tahun:tahun.value})}catch(e){error.value=getErrorMessage(e);data.value=undefined}finally{pending.value=false}await nextTick();draw()}
onMounted(muat);onBeforeUnmount(()=>chart?.destroy());watch(periode,muat)

</script>
<template><section>
<TombolKembali fallback="/mbg1" />
<KepalaHalaman judul="Statistika Menu dan Biaya" sub="Pantau jumlah menu dan tren rata-rata biaya per periode."/>
<form class="mb-5 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]" @submit.prevent="muat"><div class="grid gap-2"><Label for="periode-stat">Periode</Label><NativeSelect id="periode-stat" v-model="periode"><option value="BULANAN">Bulanan</option><option value="KUARTAL">Kuartalan</option></NativeSelect></div><div class="grid gap-2"><Label for="tahun-stat">Tahun</Label><Input id="tahun-stat" v-model.number="tahun" type="number" min="2000" max="2100"/></div><Button type="submit" class="self-end">Tampilkan</Button></form>
<p v-if="validation" class="mb-3 text-sm text-destructive">{{validation}}</p><KeadaanLayar v-if="pending" jenis="memuat"/><KeadaanLayar v-else-if="error" jenis="galat" judul="Statistik gagal dimuat" :pesan="error"><Button variant="outline" @click="muat">Coba lagi</Button></KeadaanLayar>
<template v-else-if="data"><div class="h-[360px] rounded-xl border border-border bg-card p-4"><canvas ref="canvas" role="img" aria-label="Grafik jumlah menu dan rata-rata biaya"/></div><h2 class="mb-3! mt-8! text-lg!">Rincian Periode</h2><div class="overflow-x-auto rounded-xl border border-border bg-card"><Table><TableHeader><TableRow><TableHead>Periode</TableHead><TableHead class="text-right">Jumlah Menu</TableHead><TableHead class="text-right">Rata-rata Biaya</TableHead></TableRow></TableHeader><TableBody><TableRow v-for="row in data" :key="row.label"><TableCell>{{row.label}}</TableCell><TableCell class="text-right">{{row.jumlahMenu.toLocaleString('id-ID')}}</TableCell><TableCell class="text-right">{{row.rataRataBiaya===null?'-':rupiah.format(row.rataRataBiaya)}}</TableCell></TableRow></TableBody></Table></div></template>
</section></template>
