'use client';

import { useCallback, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import type { ApplicationRole } from '@/lib/permissions';

export const GET_USERS_QUERY = gql`
  query GetUsers($pagination: PaginationInput) {
    users(pagination: $pagination) {
      items {
        id
        fullName
        email
        emailVerified
        phoneNumber
        role
        branchId
        branch { id name }
        documents {
          id
          status
        }
        bookings {
          id
          status
        }
      }
      pageInfo {
        totalCount
        totalPages
        currentPage
        hasNextPage
        hasPreviousPage
      }
    }
  }
`;

export const GET_ADMIN_BRANCHES_QUERY = gql`query AdminUserBranches { branches { id name } }`;

export const UPDATE_USER_ROLE_MUTATION = gql`
  mutation UpdateUserRole($id: ID!, $role: Role!) {
    updateUserRole(id: $id, role: $role) {
      id
      role
    }
  }
`;

export const DELETE_USER_MUTATION = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;

export const ASSIGN_USER_BRANCH_MUTATION = gql`
  mutation AssignUserBranch($userId: ID!, $branchId: ID) {
    assignUserBranch(userId: $userId, branchId: $branchId) { id branchId branch { id name } }
  }
`;

export interface AdminUser {
  id: string;
  fullName: string | null;
  email: string;
  emailVerified: boolean;
  phoneNumber: string | null;
  role: ApplicationRole;
  branchId: string | null;
  branch: { id: string; name: string } | null;
  documents: { id: string; status: 'PENDING' | 'UPLOADED' | 'OCR_PROCESSING' | 'MANUAL_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXPIRED' } | null;
  bookings: Array<{ id: string; status: string }>;
}

export const useAdminUsers = () => {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const { data, loading, error, refetch } = useQuery(GET_USERS_QUERY, {
    variables: {
      pagination: {
        page,
        pageSize: 10,
        search: searchQuery || undefined,
      },
    },
    fetchPolicy: 'network-only',
  });
  const { data: branchData } = useQuery(GET_ADMIN_BRANCHES_QUERY, { fetchPolicy: 'cache-first' });

  const [updateUserRoleMutation, { loading: updatingRole }] = useMutation(
    UPDATE_USER_ROLE_MUTATION,
    { onCompleted: () => refetch() },
  );
  const [deleteUserMutation, { loading: deleting }] = useMutation(
    DELETE_USER_MUTATION,
    { onCompleted: () => refetch() },
  );
  const [assignUserBranchMutation, { loading: assigningBranch }] = useMutation(ASSIGN_USER_BRANCH_MUTATION, { onCompleted: () => refetch() });

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const allUsers: AdminUser[] = data?.users?.items ?? [];
  const users = allUsers.filter((user) => roleFilter === 'ALL' || user.role === roleFilter);

  return {
    users,
    pageInfo: data?.users?.pageInfo,
    page,
    setPage,
    searchQuery,
    setSearchQuery: handleSearchChange,
    roleFilter,
    setRoleFilter,
    loading: loading || updatingRole || deleting || assigningBranch,
    branches: branchData?.branches ?? [],
    error,
    updateUserRole: (id: string, role: ApplicationRole) =>
      updateUserRoleMutation({ variables: { id, role } }),
    deleteUser: (id: string) => deleteUserMutation({ variables: { id } }),
    assignUserBranch: (userId: string, branchId: string | null) => assignUserBranchMutation({ variables: { userId, branchId } }),
  };
};
