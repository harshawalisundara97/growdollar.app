import React from 'react';
import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithProviders } from '../test-utils/render';
import BottomNavigation from '../components/navigation/BottomNavigation';

const routes = ['Home', 'Impact', 'Scan', 'Profile'].map((name) => ({ key: `${name}-key`, name }));
const makeNavigation = () => ({ emit: jest.fn(() => ({ defaultPrevented: false })), navigate: jest.fn() });

describe('BottomNavigation', () => {
  it('labels every tab and marks only the focused one as selected', () => {
    renderWithProviders(<BottomNavigation state={{ index: 0, routes }} navigation={makeNavigation()} />);
    expect(screen.getByLabelText('Garden').props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByLabelText('Impact').props.accessibilityState).toMatchObject({ selected: false });
    expect(screen.getByLabelText('AI plant scan').props.accessibilityState).toMatchObject({ selected: false });
    expect(screen.getByLabelText('Profile').props.accessibilityState).toMatchObject({ selected: false });
  });

  it('shows the Scan button as selected when the Scan tab is focused', () => {
    renderWithProviders(<BottomNavigation state={{ index: 2, routes }} navigation={makeNavigation()} />);
    expect(screen.getByLabelText('AI plant scan').props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByLabelText('Garden').props.accessibilityState).toMatchObject({ selected: false });
  });

  it('navigates to another tab but not to the tab already open', () => {
    const navigation = makeNavigation();
    renderWithProviders(<BottomNavigation state={{ index: 0, routes }} navigation={navigation} />);
    fireEvent.press(screen.getByLabelText('Impact'));
    expect(navigation.navigate).toHaveBeenCalledWith('Impact');
    fireEvent.press(screen.getByLabelText('AI plant scan'));
    expect(navigation.navigate).toHaveBeenCalledWith('Scan');
    navigation.navigate.mockClear();
    fireEvent.press(screen.getByLabelText('Garden'));
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
