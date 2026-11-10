import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.colors import HexColor
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        self.setFont("Helvetica-Bold", 8)
        self.setFillColor(HexColor("#475569"))
        
        # Draw header on pages after page 1
        if self._pageNumber > 1:
            self.drawString(54, 802, "ECO DIAGNÓSTICO — RELATÓRIO DE EVOLUÇÃO & BACKLOG KANBAN")
            self.setStrokeColor(HexColor("#CBD5E1"))
            self.setLineWidth(0.5)
            self.line(54, 794, 541, 794)

        # Draw footer on all pages
        self.setFont("Helvetica", 8)
        self.setFillColor(HexColor("#64748B"))
        self.drawString(54, 36, "Eco Diagnóstico | Projeto Extensionista de Sustentabilidade ESG & IA")
        page_str = f"Página {self._pageNumber} de {page_count}"
        self.drawRightString(541, 36, page_str)
        self.setStrokeColor(HexColor("#CBD5E1"))
        self.setLineWidth(0.5)
        self.line(54, 48, 541, 48)
        
        self.restoreState()

def create_kanban_pdf(filename="Eco_Diagnostico_Backlog_Evolucao.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()
    
    # Custom typography styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=HexColor("#0F766E"),
        spaceAfter=4
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10.5,
        leading=14,
        textColor=HexColor("#475569"),
        spaceAfter=12
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=17,
        textColor=HexColor("#0F766E"),
        spaceBefore=12,
        spaceAfter=6,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=14,
        textColor=HexColor("#1E293B"),
        spaceBefore=10,
        spaceAfter=5,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=HexColor("#334155"),
        spaceAfter=5
    )

    badge_done = ParagraphStyle(
        'BadgeDone',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=HexColor("#15803D"),
        alignment=1
    )

    badge_review = ParagraphStyle(
        'BadgeReview',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=HexColor("#B45309"),
        alignment=1
    )

    badge_progress = ParagraphStyle(
        'BadgeProgress',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=HexColor("#1D4ED8"),
        alignment=1
    )

    badge_ready = ParagraphStyle(
        'BadgeReady',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=HexColor("#4338CA"),
        alignment=1
    )

    badge_backlog = ParagraphStyle(
        'BadgeBacklog',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=HexColor("#6B21A8"),
        alignment=1
    )

    table_header_style = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=HexColor("#FFFFFF"),
        alignment=0
    )

    table_cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=HexColor("#1E293B")
    )

    table_cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=11,
        textColor=HexColor("#0F172A")
    )

    story = []

    # Title Block
    story.append(Paragraph("🌿 Eco Diagnóstico — Mapeamento do Projeto", title_style))
    story.append(Paragraph("<b>Relatório Executivo de Desenvolvimento, Histórico de Commits e Quadro Kanban</b><br/>"
                           "<i>Etapas: Backlog • Ready • In Progress • In Review • Done</i>", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=HexColor("#0F766E"), spaceBefore=0, spaceAfter=10))

    # Executive Overview
    story.append(Paragraph("1. Visão Geral do Projeto & Arquitetura", h1_style))
    intro_p = (
        "O <b>Eco Diagnóstico</b> é uma plataforma web desenvolvida como projeto extensionista universitário "
        "com foco em avaliação, monitoramento e direcionamento sustentável para empresas e instituições. "
        "A aplicação é baseada em <b>5 pilares fundamentais de sustentabilidade (Energia, Água, Resíduos, Materiais e Gestão)</b>, "
        "com 20 perguntas calibradas, cálculo automatizado de Nível de Maturidade e geração de Planos de Ação Inteligentes via <b>Google Gemini AI</b>.<br/><br/>"
        "<b>Tech Stack do Projeto:</b> Next.js 16 (App Router & Server Actions), Prisma ORM 7, Neon Serverless PostgreSQL, "
        "Clerk Authentication v6, Tailwind CSS, Shadcn UI e Recharts."
    )
    story.append(Paragraph(intro_p, body_style))
    story.append(Spacer(1, 6))

    # Summary Metrics Table
    summary_data = [
        [
            Paragraph("ETAPA KANBAN", table_header_style),
            Paragraph("STATUS", table_header_style),
            Paragraph("QTD. COMMITS / ITENS", table_header_style),
            Paragraph("DESCRIÇÃO DA FASE", table_header_style)
        ],
        [
            Paragraph("<b>Done</b>", table_cell_bold),
            Paragraph("Concluído", badge_done),
            Paragraph("<b>26 Commits</b>", table_cell_style),
            Paragraph("Arquitetura base, DB Prisma 7, Auth Clerk, Multitenancy, Questionário, IA Gemini, Dashboards e 404.", table_cell_style)
        ],
        [
            Paragraph("<b>In Review</b>", table_cell_bold),
            Paragraph("Em Revisão", badge_review),
            Paragraph("<b>3 Itens</b>", table_cell_style),
            Paragraph("Ajustes de Middleware Clerk v6, resiliência do postinstall/build Vercel e fallbacks da IA.", table_cell_style)
        ],
        [
            Paragraph("<b>In Progress</b>", table_cell_bold),
            Paragraph("Em Andamento", badge_progress),
            Paragraph("<b>2 Itens</b>", table_cell_style),
            Paragraph("Otimização de cache de relatórios no Neon DB e responsividade mobile dos gráficos.", table_cell_style)
        ],
        [
            Paragraph("<b>Ready</b>", table_cell_bold),
            Paragraph("Pronto p/ Sprint", badge_ready),
            Paragraph("<b>3 Itens</b>", table_cell_style),
            Paragraph("Exportação PDF/Excel dos relatórios, Webhooks Clerk para exclusão de conta e Gestão de Metas.", table_cell_style)
        ],
        [
            Paragraph("<b>Backlog</b>", table_cell_bold),
            Paragraph("Planejado", badge_backlog),
            Paragraph("<b>4 Itens</b>", table_cell_style),
            Paragraph("Benchmarking setorial comparativo, Suporte Multilingue (i18n), API Pegada de Carbono e Testes E2E.", table_cell_style)
        ]
    ]

    t_summary = Table(summary_data, colWidths=[80, 75, 110, 222])
    t_summary.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HexColor("#0F766E")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
        ('BACKGROUND', (0, 1), (-1, 1), HexColor("#F0FDF4")),
        ('BACKGROUND', (0, 2), (-1, 2), HexColor("#FFFBEB")),
        ('BACKGROUND', (0, 3), (-1, 3), HexColor("#EFF6FF")),
        ('BACKGROUND', (0, 4), (-1, 4), HexColor("#EEF2FF")),
        ('BACKGROUND', (0, 5), (-1, 5), HexColor("#FAF5FF")),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_summary)
    story.append(Spacer(1, 10))

    # Section 2: Detailed Kanban Breakdown
    story.append(Paragraph("2. Detalhamento do Fluxo Kanban & Commits", h1_style))

    # ETAPA DONE
    story.append(Paragraph("Etapa 1: DONE (Tarefas Concluídas & Entregues)", h2_style))
    story.append(Paragraph(
        "Abaixo estão listadas todas as entregas concluídas no repositório, mapeadas diretamente a partir do histórico de 31 commits do projeto:",
        body_style
    ))

    done_commits = [
        ("8c399c5 / 3a78bc0", "Setup Inicial & Configurações", "Inicialização do Next.js 16, suporte TypeScript, Tailwind CSS, ESLint, Prettier e Husky."),
        ("9de6978 / 200e0b4", "Interface de Login & Auth Base", "Criação da tela de login responsiva e estrutura de rotas públicas/protegidas."),
        ("6a430bd / 9bccecb", "Dashboard Mock & Resultado Visual", "Construção da UI do Dashboard com dados de teste, marca de água e cartões de progresso."),
        ("6f88380 / 38281df", "Questionário UI & Notificações", "Criação do fluxo visual de questionários, componente de passos e integração com biblioteca Sonner."),
        ("156e603 / b2df4e0", "Páginas Diagnóstico & Evolução", "Desenvolvimento dos componentes da página de Evolução temporal, comparativos e relatórios dinâmicos."),
        ("5456bdb / 3429da3", "Refatoração de Componentes UI", "Organização das tabelas de dados em diretórios compartilhados `shared/dashboard` e padronização de cards."),
        ("397f2c0", "Autenticação Clerk", "Integração do Clerk Auth, middleware de proteção de rotas e botão de login/logout sincronizado."),
        ("448b126", "Schema Prisma 7 & Neon DB Seed", "Configuração do Prisma 7 com adaptador PostgreSQL para Neon Serverless e seed de 32 perguntas e opções."),
        ("940d4c9", "Engine do Questionário Dinâmico", "Conexão do formulário ao Neon DB com sorteio de 20 perguntas (4 por pilar) e cálculo dinâmico de progresso."),
        ("c74ec47 / 9e302c2", "Métricas de Diagnóstico no Banco", "Integração das tabelas `Resultados` e `Diagnósticos` com consultas reais no banco de dados e links de ação."),
        ("219dfeb / 10c3a0f", "Dashboard Cards & Gráficos Real-Time", "Conexão de Donut Chart, barras de progresso e tabela comparativa de pilares aos dados do Neon PostgreSQL."),
        ("e7dcc0c", "Documentação PDR & Arquitetura", "Elaboração do README completo com PDR, diagrama ERD, especificação dos 5 pilares e algoritmo de pontuação."),
        ("51b7ae7", "Componentes Dialog & ScrollArea", "Adição de caixas de diálogo modais e áreas de rolagem customizadas para os relatórios."),
        ("bd349a0 / 4bb645c", "Integração IA Gemini & Caching", "Geração de relatórios com Google Gemini AI e sistema de cache em banco (`ActionPlan`) para otimização de tokens."),
        ("5b9e892 / 63e43fb", "Onboarding de Primeiro Acesso", "Fluxo de onboarding para cadastro de instituição (`Institution`) no primeiro login e redirecionamento automático."),
        ("16a3ca5", "Origens Dev Tunnels para Actions", "Configuração de origens permitidas para Server Actions em ambientes de tunelamento de desenvolvimento."),
        ("2e1bc16", "Multitenancy & Isolamento por Usuário", "Garantia de isolamento total de dados por `userId` do Clerk no Dashboard, Questionários e Resultados."),
        ("33054f3", "Validação de Respostas do Diagnóstico", "Verificação rigorosa de integridade dos IDs de opções de respostas antes da gravação no banco."),
        ("f693688 / 6420172", "Correção Scripts Build & Postinstall", "Ajuste do script `postinstall` para executar `prisma generate` de forma automática nos deploys."),
        ("412f764", "Simplificação Matcher Clerk Middleware", "Ajuste fino no matcher do middleware do Clerk para evitar exceções em rotas estáticas/dinâmicas."),
        ("5580923", "Página 404 Criativa & Interativa", "Implementação de página Not-Found personalizada com animação e atalho direto para o Dashboard.")
    ]

    done_table_data = [
        [
            Paragraph("COMMITS", table_header_style),
            Paragraph("FUNCIONALIDADE / ENTREGÁVEL", table_header_style),
            Paragraph("DETALHES TÉCNICOS & IMPACTO", table_header_style)
        ]
    ]

    for c_hash, c_title, c_desc in done_commits:
        done_table_data.append([
            Paragraph(f"<code>{c_hash}</code>", table_cell_bold),
            Paragraph(c_title, table_cell_bold),
            Paragraph(c_desc, table_cell_style)
        ])

    t_done = Table(done_table_data, colWidths=[95, 145, 247])
    t_done.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HexColor("#15803D")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [HexColor("#FFFFFF"), HexColor("#F8FAFC")]),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3.5),
        ('TOPPADDING', (0, 0), (-1, -1), 3.5),
    ]))
    story.append(t_done)
    story.append(Spacer(1, 10))

    # ETAPA IN REVIEW
    story.append(Paragraph("Etapa 2: IN REVIEW (Em Revisão & Validação)", h2_style))
    story.append(Paragraph(
        "Itens que já foram desenvolvidos e estão sob testes de regressão, revisão de código ou homologação:",
        body_style
    ))

    review_data = [
        [
            Paragraph("ID", table_header_style),
            Paragraph("ITEM EM REVISÃO", table_header_style),
            Paragraph("CRITÉRIO DE VALIDAÇÃO", table_header_style),
            Paragraph("RESPONSÁVEL", table_header_style)
        ],
        [
            Paragraph("REV-01", table_cell_bold),
            Paragraph("Estabilidade do Middleware Clerk v6", table_cell_bold),
            Paragraph("Validação do matcher de rotas em edge runtime para evitar bloqueios de requisições de Server Actions.", table_cell_style),
            Paragraph("Vitor Mariotto", table_cell_style)
        ],
        [
            Paragraph("REV-02", table_cell_bold),
            Paragraph("Postinstall & Prisma 7 Generate", table_cell_bold),
            Paragraph("Verificação dos scripts de automação de build na plataforma Vercel/Serverless com Prisma Client.", table_cell_style),
            Paragraph("Vitor Mariotto", table_cell_style)
        ],
        [
            Paragraph("REV-03", table_cell_bold),
            Paragraph("Tratamento de Exceções na IA Gemini", table_cell_bold),
            Paragraph("Garantia de fallback gracioso caso a API do Gemini atinja limite de quota ou demore para responder.", table_cell_style),
            Paragraph("Vitor Mariotto", table_cell_style)
        ]
    ]

    t_review = Table(review_data, colWidths=[55, 140, 202, 90])
    t_review.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HexColor("#B45309")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [HexColor("#FFFFFF"), HexColor("#FFFBEB")]),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_review)
    story.append(Spacer(1, 10))

    # ETAPA IN PROGRESS
    story.append(Paragraph("Etapa 3: IN PROGRESS (Em Desenvolvimento Ativo)", h2_style))
    story.append(Paragraph(
        "Funcionalidades que estão sendo codificadas e aprimoradas no ciclo atual:",
        body_style
    ))

    progress_data = [
        [
            Paragraph("ID", table_header_style),
            Paragraph("ATIVIDADE EM ANDAMENTO", table_header_style),
            Paragraph("ESCOPO TÉCNICO", table_header_style),
            Paragraph("PROGRESSO", table_header_style)
        ],
        [
            Paragraph("PRG-01", table_cell_bold),
            Paragraph("Revalidação Dinâmica do Cache de IA", table_cell_bold),
            Paragraph("Implementação de invalidador de cache para `ActionPlan` quando o usuário realiza um novo diagnóstico após 30 dias.", table_cell_style),
            Paragraph("75%", badge_progress)
        ],
        [
            Paragraph("PRG-02", table_cell_bold),
            Paragraph("Refinamento Responsivo dos Gráficos", table_cell_bold),
            Paragraph("Ajuste das dimensões do Donut Chart e tabela de áreas no Recharts para telas móveis abaixo de 640px.", table_cell_style),
            Paragraph("60%", badge_progress)
        ]
    ]

    t_progress = Table(progress_data, colWidths=[55, 145, 212, 75])
    t_progress.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HexColor("#1D4ED8")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [HexColor("#FFFFFF"), HexColor("#EFF6FF")]),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_progress)
    story.append(Spacer(1, 10))

    # ETAPA READY
    story.append(Paragraph("Etapa 4: READY (Pronto para Desenvolvimento / Especificado)", h2_style))
    story.append(Paragraph(
        "Demandas que foram refinadas, documentadas e estão prontas para inclusão na próxima Sprint:",
        body_style
    ))

    ready_data = [
        [
            Paragraph("ID", table_header_style),
            Paragraph("FUNCIONALIDADE READY", table_header_style),
            Paragraph("REQUISITOS & BENEFÍCIOS", table_header_style),
            Paragraph("PRIORIDADE", table_header_style)
        ],
        [
            Paragraph("RDY-01", table_cell_bold),
            Paragraph("Exportação PDF/Excel dos Relatórios", table_cell_bold),
            Paragraph("Permitir o download em PDF formatado dos resultados e plano de ação diretamente pela interface de Evolução.", table_cell_style),
            Paragraph("ALTA", badge_ready)
        ],
        [
            Paragraph("RDY-02", table_cell_bold),
            Paragraph("Webhooks do Clerk (Sincronização)", table_cell_bold),
            Paragraph("Configuração de listener HTTP para capturar exclusão/atualização de usuário e limpar registros vinculados.", table_cell_style),
            Paragraph("MÉDIA", badge_ready)
        ],
        [
            Paragraph("RDY-03", table_cell_bold),
            Paragraph("Módulo de Metas por Pilar", table_cell_bold),
            Paragraph("Interface para que a instituição defina metas de redução (Ex: +15% de eficiência em Energia até Q4).", table_cell_style),
            Paragraph("MÉDIA", badge_ready)
        ]
    ]

    t_ready = Table(ready_data, colWidths=[55, 145, 212, 75])
    t_ready.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HexColor("#4338CA")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [HexColor("#FFFFFF"), HexColor("#EEF2FF")]),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_ready)
    story.append(Spacer(1, 10))

    # ETAPA BACKLOG
    story.append(Paragraph("Etapa 5: BACKLOG (Planejamento Futuro & Visão de Produto)", h2_style))
    story.append(Paragraph(
        "Ideias e evoluções de longo prazo mapeadas no roteiro do produto:",
        body_style
    ))

    backlog_data = [
        [
            Paragraph("ID", table_header_style),
            Paragraph("INICIATIVA DO BACKLOG", table_header_style),
            Paragraph("OBJETIVO ESTRATÉGICO", table_header_style),
            Paragraph("HORIZONTE", table_header_style)
        ],
        [
            Paragraph("BKL-01", table_cell_bold),
            Paragraph("Benchmarking Setorial Comparativo", table_cell_bold),
            Paragraph("Comparar o score da instituição com a média anônima de outras empresas do mesmo setor cadastrado.", table_cell_style),
            Paragraph("Q4 2026", badge_backlog)
        ],
        [
            Paragraph("BKL-02", table_cell_bold),
            Paragraph("Internacionalização (i18n)", table_cell_bold),
            Paragraph("Suporte a múltiplos idiomas (Inglês e Espanhol) nos questionários e relatórios gerados por IA.", table_cell_style),
            Paragraph("Q1 2027", badge_backlog)
        ],
        [
            Paragraph("BKL-03", table_cell_bold),
            Paragraph("Integração com APIs de Pegada de Carbono", table_cell_bold),
            Paragraph("Conectar dados de consumo de energia e resíduos para estimar emissões equivalentes de CO2.", table_cell_style),
            Paragraph("Q1 2027", badge_backlog)
        ],
        [
            Paragraph("BKL-04", table_cell_bold),
            Paragraph("Suíte de Testes End-to-End (E2E)", table_cell_bold),
            Paragraph("Implementação de testes automatizados com Playwright para simular cadastro, onboarding e preenchimento.", table_cell_style),
            Paragraph("Q4 2026", badge_backlog)
        ]
    ]

    t_backlog = Table(backlog_data, colWidths=[55, 145, 212, 75])
    t_backlog.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), HexColor("#6B21A8")),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('GRID', (0, 0), (-1, -1), 0.5, HexColor("#CBD5E1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [HexColor("#FFFFFF"), HexColor("#FAF5FF")]),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
    ]))
    story.append(t_backlog)
    story.append(Spacer(1, 10))

    # Section 3: Architecture & Mathematical Scoring Formula
    story.append(Paragraph("3. Regras de Negócio & Algoritmo de Pontuação", h1_style))
    scoring_text = (
        "O motor de cálculo do <b>Eco Diagnóstico</b> opera consolidando 20 perguntas ativas divididas igualmente entre os 5 pilares "
        "(4 perguntas por pilar). Cada alternativa escolhida possui um peso calibrado de <code>0 a 100</code>.<br/><br/>"
        "<b>Fórmula de Pontuação por Pilar (S<sub>pilar</sub>):</b><br/>"
        "<code>S<sub>pilar</sub> = ( ∑ (Nota_Opcao * Peso_Questao) ) / 4</code><br/><br/>"
        "<b>Pontuação Global Consolidada (S<sub>global</sub>):</b><br/>"
        "<code>S<sub>global</sub> = ( S<sub>Energia</sub> + S<sub>Água</sub> + S<sub>Resíduos</sub> + S<sub>Materiais</sub> + S<sub>Gestão</sub> ) / 5</code><br/><br/>"
        "<b>Níveis de Maturidade Sustentável:</b><br/>"
        "• <b>0 a 25:</b> Inicial (Crítico) &nbsp;|&nbsp; • <b>26 a 50:</b> Em Desenvolvimento &nbsp;|&nbsp; "
        "• <b>51 a 75:</b> Avançado &nbsp;|&nbsp; • <b>76 a 100:</b> Líder em Sustentabilidade (Excelência)"
    )
    story.append(Paragraph(scoring_text, body_style))
    story.append(Spacer(1, 8))

    # Sign-off footer block
    story.append(HRFlowable(width="100%", thickness=1, color=HexColor("#CBD5E1"), spaceBefore=6, spaceAfter=8))
    story.append(Paragraph("<b>Relatório Gerado Automaticamente</b> com base no histórico de commits do repositório Git.<br/>"
                           "<b>Autor:</b> Vitor Mariotto &nbsp;|&nbsp; <b>Projeto:</b> Eco Diagnóstico &nbsp;|&nbsp; <b>Status Geral:</b> Em Evolução Ativa", body_style))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"PDF successfully generated: {filename}")

if __name__ == "__main__":
    create_kanban_pdf()
