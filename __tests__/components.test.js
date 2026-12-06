import React from 'react';
import { Text } from 'react-native';
import { fireEvent, screen, act, waitFor } from '@testing-library/react-native';
import { renderWithProviders } from '../test-utils/render';
import { makePlant } from '../test-utils/fixtures';
import PlantHealthMetrics from '../components/PlantHealthMetrics';
import PlantCard from '../components/PlantCard';
import GrowthTimeline from '../components/GrowthTimeline';
import EnvironmentalImpact from '../components/EnvironmentalImpact';
import { useConfirm } from '../components/feedback/ConfirmDialog';
import { useToast } from '../components/feedback/ToastProvider';

describe('PlantHealthMetrics (care panel)', () => {
  it('adds 30% to the chosen metric, like the original panel', () => {
    const plant = makePlant();
    const onUpdateHealth = jest.fn();
    const onCare = jest.fn();
    renderWithProviders(<PlantHealthMetrics plant={plant} now={plant.healthMetrics.lastWatered} onUpdateHealth={onUpdateHealth} onCare={onCare} />);
    fireEvent.press(screen.getByLabelText('Give water, adds 30 percent'));
    expect(onUpdateHealth).toHaveBeenCalledWith('p1', 'water', 90);
    expect(onCare).toHaveBeenCalledWith('water', 90);
  });

  it('does not change a metric that is already full', () => {
    const plant = makePlant();
    const onUpdateHealth = jest.fn();
    const onAlreadyFull = jest.fn();
    renderWithProviders(<PlantHealthMetrics plant={plant} now={plant.healthMetrics.lastSunlight} onUpdateHealth={onUpdateHealth} onAlreadyFull={onAlreadyFull} />);
    fireEvent.press(screen.getByLabelText('Sunlight is full'));
    expect(onUpdateHealth).not.toHaveBeenCalled();
    expect(onAlreadyFull).toHaveBeenCalledWith('sunlight');
  });

  it('states that growth follows time only', () => {
    renderWithProviders(<PlantHealthMetrics plant={makePlant()} onUpdateHealth={jest.fn()} />);
    expect(screen.getByText(/Growth itself follows time only/)).toBeTruthy();
  });
});

describe('PlantCard', () => {
  it('shows the plant and opens details on press', () => {
    const onPress = jest.fn();
    const plant = makePlant();
    renderWithProviders(<PlantCard plant={plant} onPress={onPress} />);
    expect(screen.getByText('Sunflower #1')).toBeTruthy();
    fireEvent.press(screen.getByLabelText(/Sunflower #1, Sunflower, Young Plant, stage 2 of 10/));
    expect(onPress).toHaveBeenCalledWith(plant);
  });

  it('warns when a plant was not saved to the account', () => {
    renderWithProviders(<PlantCard plant={makePlant({ isLocalOnly: true })} />);
    expect(screen.getByText('Not saved to your account')).toBeTruthy();
  });
});

describe('GrowthTimeline', () => {
  it('lists all 11 stages and marks the current one', () => {
    renderWithProviders(<GrowthTimeline plant={makePlant()} />);
    expect(screen.getByText('Seed')).toBeTruthy();
    expect(screen.getByText('Masterpiece')).toBeTruthy();
    expect(screen.getByLabelText(/Stage 2, Young Plant.*Current stage/)).toBeTruthy();
  });
});

describe('EnvironmentalImpact', () => {
  it('labels figures as estimates and shows the formula', () => {
    renderWithProviders(<EnvironmentalImpact plant={makePlant({ type: 'Tree', growthStage: 4 })} />);
    expect(screen.getByText('Estimated impact')).toBeTruthy();
    expect(screen.getByText(/At full growth: 2.50 kg CO₂/)).toBeTruthy();
    expect(screen.queryByText(/per year!/)).toBeNull();
  });
});

describe('feedback providers', () => {
  it('confirm() resolves true or false from the dialog', async () => {
    const results = [];
    function Harness() {
      const confirm = useConfirm();
      return <Text onPress={async () => results.push(await confirm({ title: 'Delete it?', confirmLabel: 'Delete', destructive: true }))}>open</Text>;
    }
    renderWithProviders(<Harness />);
    fireEvent.press(screen.getByText('open'));
    await waitFor(() => screen.getByText('Delete it?'));
    await act(async () => fireEvent.press(screen.getByText('Delete')));
    fireEvent.press(screen.getByText('open'));
    await waitFor(() => screen.getByText('Cancel'));
    await act(async () => fireEvent.press(screen.getByText('Cancel')));
    expect(results).toEqual([true, false]);
  });

  it('toast.show() displays the message', async () => {
    function Harness() {
      const toast = useToast();
      return <Text onPress={() => toast.show('Watered.', { type: 'water' })}>go</Text>;
    }
    renderWithProviders(<Harness />);
    fireEvent.press(screen.getByText('go'));
    await waitFor(() => expect(screen.getByText('Watered.')).toBeTruthy());
  });
});
