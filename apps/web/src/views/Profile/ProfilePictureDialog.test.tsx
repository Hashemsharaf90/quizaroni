// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vite-plus/test';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { createLightTheme } from 'shared/theme/themes';
import { DEFAULT_USER_DATA } from 'shared/constants';
import * as avatarUtils from 'utilities/avatarUtils';
import ProfilePictureDialog from './ProfilePictureDialog';

vi.mock('react-i18next', () => ({
    useTranslation: () => ({ t: (k: string) => k }),
}));

vi.mock('react-toastify', () => ({
    toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('state/api/usersAPI', () => ({
    useUpdateUserMetadata: () => ({ mutateAsync: vi.fn(), isPending: false }),
    useUploadProfilePicture: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

const renderDialog = () =>
    render(
        <ThemeProvider theme={createLightTheme()}>
            <ProfilePictureDialog
                open
                onClose={vi.fn()}
                userData={{ ...DEFAULT_USER_DATA, userUUID: 'user-1' }}
            />
        </ThemeProvider>
    );

describe('ProfilePictureDialog', () => {
    it('offers the upload', () => {
        renderDialog();
        expect(
            screen.getByText('profilePictureDialog.presetAvatars')
        ).toBeTruthy();
        expect(
            screen.getByText('profilePictureDialog.uploadCustomImage')
        ).toBeTruthy();
        expect(
            screen.getByRole('button', {
                name: 'profilePictureDialog.chooseFile',
            })
        ).toBeTruthy();
    });

    it('generates avatar URLs once, not on every render', () => {
        const generateSpy = vi.spyOn(avatarUtils, 'generateDiceBearUrl');
        try {
            renderDialog();
            // 5 styles x 8 seeds = 40 preset avatars.
            expect(generateSpy.mock.calls.length).toBe(40);

            // Selecting a preset re-renders the dialog; no avatar
            // URLs should be regenerated.
            fireEvent.click(screen.getByAltText('Adventurer 1'));
            expect(generateSpy.mock.calls.length).toBe(40);
        } finally {
            generateSpy.mockRestore();
        }
    });
});
