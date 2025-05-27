import PropTypes from 'prop-types';
import { ListSubheader, ListSubheaderProps, styled } from '@mui/material';

interface NavGroupProps {
    title: string;
}

const ListSubheaderStyle = styled(ListSubheader)<ListSubheaderProps>(
    ({ theme }) => ({
        ...theme.typography.overline,
        fontWeight: "700",
        marginTop: theme.spacing(3),
        marginBottom: theme.spacing(0),
        color: theme.palette.text.primary,
        lineHeight: "26px",
        padding: "3px 12px",
    }),
);

const NavGroup = ({ title }: NavGroupProps) => {
    return (
        <ListSubheaderStyle disableSticky>{title}</ListSubheaderStyle>
    );
};

NavGroup.propTypes = {
    title: PropTypes.string.isRequired,
};

export default NavGroup;