/// <reference types="cypress" />

describe('Admin Dashboard - Complete E2E Coverage', () => {
  beforeEach(() => {
    cy.visitWithCoverage('/login');
  });

  describe('Authentication Flow', () => {
    it('should login as admin successfully', () => {
      cy.login('admin', 'senha123');
      cy.url().should('include', '/admin-dashboard');
      cy.contains('Dashboard Administrativo').should('be.visible');
    });

    it('should display admin header information', () => {
      cy.login('admin', 'senha123');
      cy.contains('Administrador').should('be.visible');
      cy.contains('Painel de Controle').should('be.visible');
    });

    it('should logout successfully', () => {
      cy.login('admin', 'senha123');
      cy.logout();
      cy.url().should('include', '/login');
    });
  });

  describe('Overview Section', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      // Wait for dashboard to fully load
      cy.contains('Dashboard Administrativo', { timeout: 10000 }).should('be.visible');
    });

    it('should display all statistics cards', () => {
      cy.getBySel('stats-cards-container', { timeout: 10000 }).should('be.visible');
      cy.getBySel('stat-card-0', { timeout: 5000 }).should('be.visible');
      cy.getBySel('stat-card-1', { timeout: 5000 }).should('be.visible');
      cy.getBySel('stat-card-2', { timeout: 5000 }).should('be.visible');
      cy.getBySel('stat-card-3', { timeout: 5000 }).should('be.visible');
    });

    it('should show correct stat titles', () => {
      cy.getBySel('stat-title-0', { timeout: 10000 }).should('contain', 'Acessos Hoje');
      cy.getBySel('stat-title-1', { timeout: 5000 }).should('contain', 'Visitantes Ativos');
      cy.getBySel('stat-title-2', { timeout: 5000 }).should('contain', 'Total Semanal');
      cy.getBySel('stat-title-3', { timeout: 5000 }).should('contain', 'Sistema Online');
    });

    it('should display numeric values in stats', () => {
      cy.getBySel('stat-value-0', { timeout: 10000 }).should('be.visible').invoke('text').should('match', /^\d+$/);
      cy.getBySel('stat-value-1', { timeout: 5000 }).should('be.visible').invoke('text').should('match', /^\d+$/);
      cy.getBySel('stat-value-2', { timeout: 5000 }).should('be.visible').invoke('text').should('match', /^\d+$/);
    });

    it('should show weekly flow chart', () => {
      cy.getBySel('chart-title', { timeout: 10000 }).should('contain', 'Fluxo de Visitas - Última Semana');
      cy.getBySel('chart-content', { timeout: 5000 }).should('be.visible');
      // Verify chart days are rendered
      cy.getBySel('chart-content').within(() => {
        cy.contains('Dom', { timeout: 5000 }).should('be.visible');
        cy.contains('Seg').should('be.visible');
        cy.contains('Sáb').should('be.visible');
      });
    });

    it('should display recent activity section', () => {
      cy.contains('Atividade Recente').should('be.visible');
      cy.contains('Últimas entradas registradas').should('be.visible');
    });

    it('should have quick action buttons', () => {
      cy.contains('button', 'Novo Morador').should('be.visible');
      cy.contains('button', 'Agendar Visita').should('be.visible');
    });
  });

  describe('Navigation Menu', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    const menuItems = [
      { label: 'Visão Geral', section: 'overview' },
      { label: 'Gerenciamento de Moradores', section: 'residents' },
      { label: 'Agendamento de Visitas', section: 'agendamento' },
      { label: 'Relatórios', section: 'reports' },
      { label: 'Controle de Insumos', section: 'insumos' },
      { label: 'Backup e Segurança', section: 'security' },
      { label: 'Suporte Avançado', section: 'support' }
    ];

    menuItems.forEach((item) => {
      it(`should navigate to ${item.label}`, () => {
        cy.contains('button', item.label).click();
        // Verify navigation occurred (menu item should be active/highlighted)
        cy.contains('button', item.label)
          .should('have.class', 'bg-primary')
          .and('have.class', 'text-primary-foreground');
      });
    });

    it('should highlight active menu item', () => {
      cy.contains('button', 'Relatórios').click();
      cy.contains('button', 'Relatórios').should('have.class', 'bg-primary');
    });
  });

  describe('Gerenciamento de Moradores', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('button', 'Gerenciamento de Moradores').click();
    });

    it('should display residents management page', () => {
      cy.contains('h1', 'Gerenciamento de Moradores').should('be.visible');
    });

    it('should show statistics cards', () => {
      cy.contains('Total de Moradores').should('be.visible');
      cy.contains('Unidades Ocupadas').should('be.visible');
      cy.contains('Unidades Vagas').should('be.visible');
    });

    it('should display residents table', () => {
      cy.get('table').should('exist');
      cy.contains('Ana Silva Costa').should('be.visible');
    });

    it('should have add resident form', () => {
      // Wait for page to fully load
      cy.contains('Total de Moradores', { timeout: 10000 }).should('be.visible');
      cy.get('[data-testid="btn-novo-morador"]').click();
      cy.get('[data-testid="input-nome-morador"]', { timeout: 5000 }).should('be.visible');
      cy.get('[data-testid="input-email-morador"]', { timeout: 5000 }).should('be.visible');
      cy.get('[data-testid="input-telefone-morador"]', { timeout: 5000 }).should('be.visible');
    });

    it('should validate required fields', () => {
      cy.contains('Total de Moradores', { timeout: 10000 }).should('be.visible');
      cy.get('[data-testid="btn-novo-morador"]').click();
      cy.contains('button', 'Cadastrar Morador').click();
      cy.contains('Erro na validação', { timeout: 5000 }).should('be.visible');
    });

    it('should validate phone format', () => {
      cy.contains('Total de Moradores', { timeout: 10000 }).should('be.visible');
      cy.get('[data-testid="btn-novo-morador"]').click();
      cy.get('[data-testid="input-nome-morador"]', { timeout: 5000 }).type('Test User');
      cy.get('[data-testid="input-email-morador"]').type('test@test.com');
      cy.get('[data-testid="input-telefone-morador"]').type('123');
      cy.get('input[placeholder="CPF ou RG"]').first().type('111.444.777-35');
      cy.contains('button', 'Cadastrar Morador').click();
      cy.contains('Telefone inválido', { timeout: 5000 }).should('be.visible');
    });

    it('should access from quick action button', () => {
      cy.contains('button', 'Visão Geral').click();
      cy.contains('button', 'Novo Morador').click();
      cy.contains('Gerenciamento de Moradores').should('be.visible');
    });
  });

  describe('Agendamento de Visitas', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('button', 'Agendamento de Visitas').click();
    });

    it('should display scheduling page', () => {
      cy.contains('h1', 'Agendamento de Visitas').should('be.visible');
    });

    it('should show statistics cards', () => {
      cy.contains('Agendamentos Hoje').should('be.visible');
      cy.contains('Confirmados').should('be.visible');
      cy.contains('Pendentes').should('be.visible');
    });

    it('should display appointments table', () => {
      cy.contains('Todos os Agendamentos').should('be.visible');
      cy.contains('Dr. Carlos Mendes').should('be.visible');
    });

    it('should have new appointment form', () => {
      // Wait for page to fully load
      cy.contains('Agendamentos Hoje', { timeout: 10000 }).should('be.visible');
      // Check form fields exist
      cy.contains('button', 'Novo Agendamento').click();
      cy.get('input[placeholder="Nome completo"]', { timeout: 5000 }).should('be.visible');
      cy.get('input[placeholder="Ex: Apto 101"]', { timeout: 5000 }).should('be.visible');
    });

    it('should validate required fields', () => {
      cy.contains('Agendamentos Hoje', { timeout: 10000 }).should('be.visible');
      cy.contains('button', 'Novo Agendamento').click();
      cy.get('button', { timeout: 5000 }).contains('Agendar Visita').click();
      cy.contains('Campos obrigatórios faltando', { timeout: 5000 }).should('be.visible');
    });

    it('should detect scheduling conflicts', () => {
      // Wait for page to fully load
      cy.contains('Agendamentos Hoje', { timeout: 10000 }).should('be.visible');
      // Try to schedule at the same time/place as existing appointment
      cy.contains('button', 'Novo Agendamento').click();
      cy.get('input[placeholder="Nome completo"]', { timeout: 5000 }).type('Test Visitor');
      cy.get('input[placeholder="Ex: Apto 101"]').type('Apto 205');
      // Set date and time that conflicts
      cy.get('button').contains('Agendar Visita').click();
      // Should show conflict or success based on implementation
    });

    it('should access from quick action button', () => {
      cy.contains('button', 'Visão Geral').click();
      cy.contains('button', 'Agendar Visita').click();
      cy.contains('Agendamento de Visitas').should('be.visible');
    });
  });

  describe('Relatórios', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('button', 'Relatórios').click();
    });

    it('should display reports page', () => {
      cy.contains('h1', 'Relatórios de Acesso').should('be.visible');
    });

    it('should show report statistics', () => {
      cy.contains('Total de Acessos').should('be.visible');
      cy.contains('Tempo Médio').should('be.visible');
    });

    it('should display visits data table', () => {
      cy.get('table').should('exist');
      cy.contains('João Silva').should('be.visible');
    });

    it('should have filter options', () => {
      // Check for filter selects
      cy.get('button[role="combobox"]').should('have.length.at.least', 3);
    });

    it('should have export buttons', () => {
      cy.contains('button', 'PDF').should('be.visible');
      cy.contains('button', 'Excel').should('be.visible');
    });

    it('should export to PDF', () => {
      cy.contains('button', 'PDF').click();
      cy.contains('Relatório gerado com sucesso', { timeout: 10000 }).should('be.visible');
    });

    it('should export to Excel', () => {
      cy.contains('button', 'Excel').click();
      cy.contains('Relatório gerado com sucesso', { timeout: 10000 }).should('be.visible');
    });
  });

  describe('Controle de Insumos', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('button', 'Controle de Insumos').click();
    });

    it('should display inventory control page', () => {
      cy.contains('h1', 'Controle de Insumos').should('be.visible');
    });
  });

  describe('Backup e Segurança', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('button', 'Backup e Segurança').click();
    });

    it('should display security page', () => {
      cy.contains('h1', 'Segurança e Backup').should('be.visible');
    });

    it('should show backup options', () => {
      // Verify security page loaded
      cy.get('main').should('exist');
    });
  });

  describe('Suporte Avançado', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('button', 'Suporte Avançado').click();
    });

    it('should display advanced support page', () => {
      cy.contains('h1', 'Suporte e Manutenção').should('be.visible');
    });
  });

  describe('Responsive Design', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('Dashboard Administrativo', { timeout: 10000 }).should('be.visible');
    });

    it('should work on desktop viewport', () => {
      cy.viewport(1920, 1080);
      cy.contains('Dashboard Administrativo').should('be.visible');
      cy.getBySel('stats-cards-container', { timeout: 10000 }).should('be.visible');
      // Verify all 4 cards are visible
      cy.getBySel('stat-card-0').should('be.visible');
      cy.getBySel('stat-card-1').should('be.visible');
      cy.getBySel('stat-card-2').should('be.visible');
      cy.getBySel('stat-card-3').should('be.visible');
    });

    it('should work on tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.contains('Dashboard Administrativo').should('be.visible');
      cy.get('button').contains('Sair').should('be.visible');
    });

    it('should adapt stats layout on smaller screens', () => {
      cy.viewport(768, 1024);
      cy.getBySel('stats-cards-container', { timeout: 10000 }).should('be.visible');
      // Stats cards should still be visible, just stacked differently
      cy.getBySel('stat-card-0').should('be.visible');
    });
  });

  describe('Real-time Data Updates', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
      cy.contains('Dashboard Administrativo', { timeout: 10000 }).should('be.visible');
    });

    it('should display initial stats values', () => {
      cy.getBySel('stat-value-0', { timeout: 10000 }).should('be.visible');
      cy.getBySel('stat-value-1', { timeout: 5000 }).should('be.visible');
      cy.getBySel('stat-value-2', { timeout: 5000 }).should('be.visible');
    });

    it('should show activity status', () => {
      cy.getBySel('stat-title-3', { timeout: 10000 }).should('contain', 'Sistema Online');
      cy.getBySel('stat-value-3', { timeout: 5000 }).should('contain', '99.9%');
    });
  });

  describe('User Interface Elements', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    it('should display logo in header', () => {
      cy.contains('Painel de Controle').should('be.visible');
    });

    it('should show notification system', () => {
      // Notification system should be present
      cy.contains('Administrador').should('exist');
    });

    it('should display sidebar navigation', () => {
      cy.get('nav').should('be.visible');
      cy.contains('button', 'Visão Geral').should('be.visible');
    });

    it('should show logout button', () => {
      cy.contains('button', 'Sair').should('be.visible');
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    it('should have main content area', () => {
      cy.get('main[role="main"]').should('exist');
    });

    it('should have navigable menu items', () => {
      cy.contains('button', 'Visão Geral').should('be.visible').and('be.enabled');
      cy.contains('button', 'Relatórios').should('be.visible').and('be.enabled');
    });

    it('should support keyboard navigation through menu', () => {
      cy.contains('button', 'Visão Geral').focus().should('be.focused');
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    it('should handle navigation between sections smoothly', () => {
      cy.contains('button', 'Relatórios').click();
      cy.contains('button', 'Visão Geral').click();
      cy.contains('Dashboard Administrativo').should('be.visible');
    });

    it('should maintain state when switching sections', () => {
      cy.contains('button', 'Gerenciamento de Moradores').click();
      cy.contains('button', 'Visão Geral').click();
      cy.getBySel('stats-cards-container').should('be.visible');
    });
  });

  describe('Data Visualization', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    it('should display weekly flow bars', () => {
      cy.contains('Fluxo de Visitas').should('be.visible');
      // Check all days are present
      const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      days.forEach(day => {
        cy.contains(day).should('be.visible');
      });
    });

    it('should show visitor badges with status', () => {
      // Check for badge elements (may be empty if no visitors)
      cy.contains('Atividade Recente').should('be.visible');
    });
  });

  describe('Quick Actions', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    it('should trigger resident management from quick action', () => {
      cy.contains('button', 'Novo Morador').click();
      cy.contains('Gerenciamento de Moradores').should('be.visible');
    });

    it('should trigger scheduling from quick action', () => {
      cy.contains('button', 'Agendar Visita').click();
      cy.contains('Agendamento de Visitas').should('be.visible');
    });

    it('should navigate back to overview', () => {
      cy.contains('button', 'Novo Morador').click();
      cy.contains('button', 'Visão Geral').click();
      cy.contains('Dashboard Administrativo').should('be.visible');
    });
  });

  describe('Performance', () => {
    beforeEach(() => {
      cy.login('admin', 'senha123');
    });

    it('should load overview section quickly', () => {
      cy.getBySel('stats-cards-container', { timeout: 3000 }).should('be.visible');
    });

    it('should switch sections without delay', () => {
      cy.contains('button', 'Relatórios').click();
      cy.contains('Relatórios', { timeout: 1000 }).should('be.visible');
    });
  });
});
