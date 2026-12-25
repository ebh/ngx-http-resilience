import { FakeBackend } from '../../fake-backend';
import { StateService } from '../../services/state.service';
import { ControlsComponent } from './controls.component';

describe(ControlsComponent.name, () => {
  beforeEach(() => {
    const fakeBackend: FakeBackend = {
      updateConfig: cy.stub(),
      activeConfig: () => ({
        minDelay: 0,
        maxDelay: 0,
        errorRate: 0,
        errorCodes: new Map(),
      }),
    };

    const stateService = new StateService();
    stateService.init(fakeBackend);

    cy.mount(ControlsComponent, {
      providers: [{ provide: StateService, useValue: stateService }],
    });
  });

  it('renders controls', () => {
    // Should start of running
    cy.findByLabelText('Running').should('exist');

    // Should be able to pause
    cy.findByRole('checkbox').click();
    cy.findByLabelText('Paused').should('exist');

    // Should be able to resume
    cy.findByRole('checkbox').click();
    cy.findByLabelText('Running').should('exist');
  });
});
