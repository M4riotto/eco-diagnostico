import Link from "next/link";
import { Button } from "@/app/_components/ui/button";
import { Card, CardContent } from "@/app/_components/ui/card";
import { Lightbulb, PlusCircle } from "lucide-react";

export function EmptyDiagnostics() {
  return (
    <Card className="border-dashed border-2 border-emerald-200 bg-emerald-50/30">
      <CardContent className="flex flex-col items-center justify-center p-12 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Lightbulb className="h-8 w-8" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-800">
          Nenhum diagnóstico encontrado
        </h2>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          Para receber recomendações personalizadas geradas por Inteligência Artificial, sua instituição precisa realizar o primeiro Eco-Diagnóstico.
        </p>
        <Link href="/questionarios" className="mt-6">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
            <PlusCircle className="h-4 w-4" />
            Iniciar Novo Diagnóstico
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
