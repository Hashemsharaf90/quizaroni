// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vite-plus/test';
import { cleanup, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { DEFAULT_USER_RESPONSE } from 'shared/constants';
import { createLightTheme } from 'shared/theme/themes';
import { useCreateSetStore } from 'state/stores/createSet';
import CreateSetHeader from './CreateSetHeader';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (k: string) => k }),
}));
vi.mock('react-router-dom', () => ({
    Link: () => null,
    useNavigate: () => vi.fn(),
    useParams: () => ({}),
}));
vi.mock('state/api/usersAPI', () => ({
    useGetUser: () => ({ data: DEFAULT_USER_RESPONSE }),
}));

const muiTheme = createLightTheme();

afterEach(cleanup);

const renderHeader = (showSaveDisabledReason: boolean) =>
    render(
        <ThemeProvider theme={muiTheme}>
            <CreateSetHeader
                advancedSectionProps={{ onBlankInputsSubmit: vi.fn() }}
                description=""
                labels={[]}
                mainButtonDisabled={showSaveDisabledReason}
                onDescriptionChange={vi.fn()}
                onLabelsChange={vi.fn()}
                onTitleChange={vi.fn()}
                saveChanges={vi.fn()}
                showSaveDisabledReason={showSaveDisabledReason}
                title=""
            />
        </ThemeProvider>
    );

it('names every input (#406)', () => {
    useCreateSetStore.getState().setAdvancedSectionProps({
        blankCardsCount: 0,
        expanded: true,
    });
    renderHeader(true);
    const title = screen.getByRole('textbox', { name: 'create.title' });
    expect((title as HTMLInputElement).required).toBe(true);
    screen.getByRole('textbox', { name: 'create.description' });
    screen.getByRole('combobox', { name: 'create.labels' });
    screen.getByRole('spinbutton', { name: 'create.addBlankCards' });
});

it('describes the title and Save with the reason Save is disabled', () => {
    renderHeader(true);
    const { id } = screen.getByText('create.saveDisabledReason');
    for (const element of [
        screen.getByRole('textbox', { name: 'create.title' }),
        screen.getByRole('button', { name: 'create.saveChanges' }),
    ]) {
        expect(element.getAttribute('aria-describedby')).toBe(id);
    }
});

it('gives no reason when there is none', () => {
    renderHeader(false);
    expect(screen.queryByText('create.saveDisabledReason')).toBeNull();
    const title = screen.getByRole('textbox', { name: 'create.title' });
    expect(title.getAttribute('aria-describedby')).toBeNull();
});
