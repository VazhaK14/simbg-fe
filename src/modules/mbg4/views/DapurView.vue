<script setup lang="ts">
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDateTime } from '@/lib/format'
import { fetchDapurPage, sinkronkanDapur } from '../api/api'
import { useMbg4Page } from '../api/useMbg4Page'
import Mbg4Pagination from '../components/Mbg4Pagination.vue'
import MasterDataHeader from '../components/MasterDataHeader.vue'
import MasterDataListState from '../components/MasterDataListState.vue'

const { rows: data, result, pending, error, retry, setPage } = useMbg4Page(fetchDapurPage)
const columns = ['ID', 'Nama dapur', 'Lokasi', 'Status', 'Pembaruan hasil sinkronisasi']
</script>

<template>
  <section class="space-y-5">
    <MasterDataHeader
      judul="Daftar Dapur"
      deskripsi="Lihat data dapur SPPG yang disinkronkan dari SIMBG3."
      sumber="SIMBG3"
      :sinkronkan="sinkronkanDapur"
      @selesai="retry"
    />
    <MasterDataListState
      :pending="pending"
      :error="error"
      :has-rows="Boolean(data?.length)"
      empty-message="Belum ada dapur untuk ditampilkan"
      @retry="retry"
    >
      <Table>
        <TableCaption class="sr-only">Daftar dapur</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead v-for="column in columns" :key="column" scope="col">{{ column }}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="dapur in data" :key="dapur.id">
            <TableCell class="font-mono text-xs font-medium">{{ dapur.id }}</TableCell>
            <TableCell>{{ dapur.nama }}</TableCell>
            <TableCell>{{ dapur.lokasi }}</TableCell>
            <TableCell>
              <Badge :variant="dapur.status === 'AKTIF' ? 'secondary' : 'outline'">
                {{ dapur.status === 'AKTIF' ? 'AKTIF' : 'TIDAK AKTIF' }}
              </Badge>
            </TableCell>
            <TableCell>
              <time v-if="dapur.updatedAt" :datetime="dapur.updatedAt">{{
                formatDateTime(dapur.updatedAt)
              }}</time>
              <span v-else>—</span>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </MasterDataListState>
    <Mbg4Pagination :result="result" :pending="pending" @change="setPage" />
  </section>
</template>
