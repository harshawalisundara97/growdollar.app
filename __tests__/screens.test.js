import React from 'react';
import { fireEvent, screen, act, waitFor } from '@testing-library/react-native';
import { renderWithProviders } from '../test-utils/render';
import { makePlant, HOUR } from '../test-utils/fixtures';

const mockAuth = { user: null, login: jest.fn(), signup: jest.fn(), logout: jest.fn() };
const mockPlants = {
  plants: [],
  isLoading: false,
  addPlant: jest.fn(),
  deletePlant: jest.fn(),
  updatePlantHealth: jest.fn(),
  addPlantPhoto: jest.fn(),
  refreshPlants: jest.fn(),
};
jest.mock('../context/AuthContext', () => ({ useAuth: () => mockAuth }));
jest.mock('../context/PlantContext', () => ({ usePlants: () => mockPlants }));

const nav = () => ({ navigate: jest.fn(), goBack: jest.fn(), replace: jest.fn(), addListener: jest.fn(() => jest.fn()) });

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.user = { uid: 'u1', name: 'Ada Gardener', email: 'ada@example.com', createdAt: '2026-01-15T00:00:00Z' };
  mockPlants.plants = [];
  mockPlants.isLoading = false;
});

describe('LoginScreen', () => {
  const LoginScreen = require('../screens/LoginScreen').default;

  it('shows inline errors and does not call login when fields are empty', async () => {
    renderWithProviders(<LoginScreen navigation={nav()} />);
    await act(async () => fireEvent.press(screen.getByLabelText('Log in')));
    expect(screen.getByText('Enter your email address.')).toBeTruthy();
    expect(screen.getByText('Enter your password.')).toBeTruthy();
    expect(mockAuth.login).not.toHaveBeenCalled();
  });

  it('logs in with a trimmed email and shows server errors inline', async () => {
    mockAuth.login.mockResolvedValue({ success: false, error: 'Invalid email or password.' });
    renderWithProviders(<LoginScreen navigation={nav()} />);
    fireEvent.changeText(screen.getByPlaceholderText('you@example.com'), '  ada@example.com ');
    fireEvent.changeText(screen.getByPlaceholderText('Your password'), 'secret1');
    await act(async () => fireEvent.press(screen.getByLabelText('Log in')));
    expect(mockAuth.login).toHaveBeenCalledWith('ada@example.com', 'secret1');
    expect(screen.getByText('Invalid email or password.')).toBeTruthy();
  });

  it('can reveal the password', () => {
    renderWithProviders(<LoginScreen navigation={nav()} />);
    const input = screen.getByPlaceholderText('Your password');
    expect(input.props.secureTextEntry).toBe(true);
    fireEvent.press(screen.getByLabelText('Show password'));
    expect(screen.getByPlaceholderText('Your password').props.secureTextEntry).toBe(false);
  });
});

describe('SignUpScreen', () => {
  const SignUpScreen = require('../screens/SignUpScreen').default;

  it('shows a check-your-email state when confirmation is required', async () => {
    mockAuth.signup.mockResolvedValue({ success: true, needsConfirmation: true });
    renderWithProviders(<SignUpScreen navigation={nav()} />);
    fireEvent.changeText(screen.getByPlaceholderText('Your name'), 'Ada');
    fireEvent.changeText(screen.getByPlaceholderText('you@example.com'), 'ada@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('Create a password'), 'secret1');
    fireEvent.changeText(screen.getByPlaceholderText('Repeat your password'), 'secret1');
    await act(async () => fireEvent.press(screen.getByLabelText('Create account')));
    expect(mockAuth.signup).toHaveBeenCalledWith('Ada', 'ada@example.com', 'secret1');
    expect(screen.getByText('Check your email')).toBeTruthy();
  });

  it('blocks mismatched passwords', async () => {
    renderWithProviders(<SignUpScreen navigation={nav()} />);
    fireEvent.changeText(screen.getByPlaceholderText('Your name'), 'Ada');
    fireEvent.changeText(screen.getByPlaceholderText('you@example.com'), 'ada@example.com');
    fireEvent.changeText(screen.getByPlaceholderText('Create a password'), 'secret1');
    fireEvent.changeText(screen.getByPlaceholderText('Repeat your password'), 'secret2');
    await act(async () => fireEvent.press(screen.getByLabelText('Create account')));
    expect(screen.getByText("Passwords don't match.")).toBeTruthy();
    expect(mockAuth.signup).not.toHaveBeenCalled();
  });
});

describe('PurchaseScreen (simulated payment)', () => {
  const PurchaseScreen = require('../screens/PurchaseScreen').default;

  it('labels the checkout as a demo with no real payment', () => {
    renderWithProviders(<PurchaseScreen navigation={nav()} />);
    expect(screen.getByText('$1.00')).toBeTruthy();
    expect(screen.getByText(/no real payment is taken/)).toBeTruthy();
  });

  it('plants the selected seed after the simulated delay and offers to view it', async () => {
    const plant = makePlant({ id: 'new', type: 'Rose', name: 'Rose #1', growthStage: 0 });
    mockPlants.addPlant.mockResolvedValue(plant);
    const navigation = nav();
    renderWithProviders(<PurchaseScreen navigation={navigation} />);
    fireEvent.press(screen.getByLabelText('Rose'));
    fireEvent.press(screen.getByLabelText('Save planting location'));
    expect(screen.getByLabelText('Save planting location').props.accessibilityState).toEqual({ checked: false });
    const started = Date.now();
    await act(async () => fireEvent.press(screen.getByLabelText('Plant Rose')));
    await waitFor(() => screen.getByText('Seed planted'), { timeout: 4000 });
    expect(Date.now() - started).toBeGreaterThanOrEqual(1400);
    expect(mockPlants.addPlant).toHaveBeenCalledWith('Rose', '#FF1493', null);
    expect(screen.getByText(/no payment was taken/)).toBeTruthy();
    fireEvent.press(screen.getByLabelText('View my plant'));
    expect(navigation.replace).toHaveBeenCalledWith('PlantDetail', { plant });
  }, 10000);
});

describe('PlantDetailScreen', () => {
  const PlantDetailScreen = require('../screens/PlantDetailScreen').default;

  it('renders the growth experience and deletes only after confirmation', async () => {
    const plant = makePlant();
    mockPlants.plants = [plant];
    mockPlants.deletePlant.mockResolvedValue();
    renderWithProviders(<PlantDetailScreen route={{ params: { plant } }} navigation={nav()} />);
    expect(screen.getAllByText('Sunflower #1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Care').length).toBeGreaterThan(0);
    expect(screen.getByText('Growth timeline')).toBeTruthy();

    fireEvent.press(screen.getByLabelText('Delete plant'));
    await waitFor(() => screen.getByText('Remove Sunflower #1?'));
    expect(mockPlants.deletePlant).not.toHaveBeenCalled();
    await act(async () => fireEvent.press(screen.getAllByLabelText('Delete plant').pop()));
    expect(mockPlants.deletePlant).toHaveBeenCalledWith('p1');
  });

  it('waters the plant through the care panel', () => {
    const plant = makePlant();
    mockPlants.plants = [plant];
    renderWithProviders(<PlantDetailScreen route={{ params: { plant } }} navigation={nav()} />);
    fireEvent.press(screen.getByLabelText('Give water, adds 30 percent'));
    expect(mockPlants.updatePlantHealth).toHaveBeenCalledWith('p1', 'water', expect.any(Number));
  });
});

describe('Garden, collection, impact, profile and scan screens', () => {
  const plants = () => [
    makePlant(),
    makePlant({ id: 'p2', type: 'Tree', name: 'Tree #2', growthStage: 10, purchasedAt: Date.now() - 30 * HOUR, environmentalImpact: { carbonOffset: 2.5, oxygenProduced: 1.83, treesEquivalent: 0.1136 } }),
  ];

  it('HomeScreen greets the user and shows the collection', () => {
    mockPlants.plants = plants();
    const HomeScreen = require('../screens/HomeScreen').default;
    renderWithProviders(<HomeScreen navigation={nav()} />);
    expect(screen.getByText(/Ada/)).toBeTruthy();
    expect(screen.getAllByText('Tree #2').length).toBeGreaterThan(0);
  });

  it('HomeScreen shows one stat strip with counts and CO2 to two decimals', () => {
    mockPlants.plants = plants();
    const HomeScreen = require('../screens/HomeScreen').default;
    renderWithProviders(<HomeScreen navigation={nav()} />);
    expect(screen.getByLabelText('Plants: 2')).toBeTruthy();
    expect(screen.getByLabelText('Grown: 1')).toBeTruthy();
    expect(screen.getByLabelText(/^Est\. CO₂: \d+\.\d{2} kg$/)).toBeTruthy();
  });

  it('HomeScreen shows an empty state with no plants', () => {
    const HomeScreen = require('../screens/HomeScreen').default;
    renderWithProviders(<HomeScreen navigation={nav()} />);
    expect(screen.getAllByText(/seed/i).length).toBeGreaterThan(0);
  });

  it('pickFeaturedPlant prefers plants that need care, then growing plants', () => {
    const { pickFeaturedPlant } = require('../screens/HomeScreen');
    const [young, grown] = plants();
    expect(pickFeaturedPlant([])).toBeNull();
    expect(pickFeaturedPlant([grown, young]).id).toBe('p1');
    expect(pickFeaturedPlant([grown]).id).toBe('p2');
  });

  it('MyPlantsScreen filters the collection', () => {
    mockPlants.plants = plants();
    const MyPlantsScreen = require('../screens/MyPlantsScreen').default;
    renderWithProviders(<MyPlantsScreen navigation={nav()} />);
    expect(screen.getByLabelText('All · 2')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Fully grown · 1'));
    expect(screen.getByText('Tree #2')).toBeTruthy();
    expect(screen.queryByText('Sunflower #1')).toBeNull();
  });

  it('ImpactScreen totals stored estimates and says they are not real offsets', () => {
    mockPlants.plants = plants();
    const ImpactScreen = require('../screens/ImpactScreen').default;
    renderWithProviders(<ImpactScreen navigation={nav()} />);
    expect(screen.getByText(/no real trees are planted/)).toBeTruthy();
    const { impactByType } = require('../screens/ImpactScreen');
    expect(impactByType(plants()).map((t) => t.type)).toEqual(['Tree', 'Sunflower']);
  });

  it('ProfileScreen shows account info and asks before logging out', async () => {
    const ProfileScreen = require('../screens/ProfileScreen').default;
    renderWithProviders(<ProfileScreen />);
    expect(screen.getByText('ada@example.com')).toBeTruthy();
    fireEvent.press(screen.getByLabelText('Log out'));
    await waitFor(() => screen.getByText('Log out?'));
    expect(mockAuth.logout).not.toHaveBeenCalled();
  });

  it('AiScanScreen is honest that the feature is not available yet', () => {
    const AiScanScreen = require('../screens/AiScanScreen').default;
    renderWithProviders(<AiScanScreen />);
    expect(screen.getByText('Coming soon')).toBeTruthy();
    expect(screen.getByText(/isn't available yet/)).toBeTruthy();
  });
});
