'use client'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ReactNode } from "react"
import { Ruler } from "lucide-react"

interface SizeChartProps {
  children?: ReactNode
}

export function SizeChart({ children }: SizeChartProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children || (
          <button className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary hover:underline underline-offset-4 flex items-center gap-1">
             <Ruler className="w-3 h-3" />
             Size Guide
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl bg-white dark:bg-zinc-950 rounded-none border border-border/50 p-0 overflow-hidden">
        <DialogHeader className="p-6 border-b border-border/50 bg-gray-50/50 dark:bg-zinc-900/50">
          <DialogTitle className="text-xl font-heading font-bold uppercase tracking-widest text-center">
            Size Chart
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-6 overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-zinc-900 text-xs uppercase font-bold tracking-widest text-muted-foreground border-b border-border/50">
              <tr>
                <th scope="col" className="px-6 py-4">Size</th>
                <th scope="col" className="px-6 py-4">Length (IN)</th>
                <th scope="col" className="px-6 py-4">Length (CM)</th>
                <th scope="col" className="px-6 py-4">Chest (IN)</th>
                <th scope="col" className="px-6 py-4">Chest (CM)</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border/50 hover:bg-gray-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                <td className="px-6 py-4 font-bold uppercase">S</td>
                <td className="px-6 py-4">26-28</td>
                <td className="px-6 py-4">66-68</td>
                <td className="px-6 py-4">34-36</td>
                <td className="px-6 py-4">86-91</td>
              </tr>
              <tr className="border-b border-border/50 hover:bg-gray-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                <td className="px-6 py-4 font-bold uppercase">M</td>
                <td className="px-6 py-4">27-29</td>
                <td className="px-6 py-4">70-72</td>
                <td className="px-6 py-4">19-21</td>
                <td className="px-6 py-4">50-52</td>
              </tr>
              <tr className="border-b border-border/50 hover:bg-gray-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                <td className="px-6 py-4 font-bold uppercase">L</td>
                <td className="px-6 py-4">29-30</td>
                <td className="px-6 py-4">74-76</td>
                <td className="px-6 py-4">21-23</td>
                <td className="px-6 py-4">54-58</td>
              </tr>
              <tr className="border-b border-border/50 hover:bg-gray-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                <td className="px-6 py-4 font-bold uppercase">XL</td>
                <td className="px-6 py-4">30-31</td>
                <td className="px-6 py-4">76-79</td>
                <td className="px-6 py-4">23-25</td>
                <td className="px-6 py-4">58-64</td>
              </tr>
              <tr className="hover:bg-gray-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                <td className="px-6 py-4 font-bold uppercase">2XL</td>
                <td className="px-6 py-4">31-32</td>
                <td className="px-6 py-4">79-81</td>
                <td className="px-6 py-4">25-27</td>
                <td className="px-6 py-4">64-69</td>
              </tr>
            </tbody>
          </table>
          <div className="mt-6 text-xs text-muted-foreground bg-gray-50 dark:bg-zinc-900 p-4 rounded-none border border-border/50">
            <p className="font-bold mb-2 uppercase tracking-widest">How to measure</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Length: Measure from the highest point of the shoulder to the bottom hem.</li>
              <li>Chest: Measure across the chest 1 inch below the armhole when laid flat.</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
