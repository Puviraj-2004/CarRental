'use client';

import { useEffect, useMemo, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import { Alert, Box, Button, Card, Chip, CircularProgress, Divider, Stack, TextField, Typography } from '@mui/material';

const POLICIES = gql`query ConfigurationPolicies { configurationPolicies { id key category description activeVersion versions { id version status value effectiveFrom publishedAt createdAt } } }`;
const SAVE_DRAFT = gql`mutation SaveConfigurationDraft($input: SaveConfigurationPolicyDraftInput!) { saveConfigurationPolicyDraft(input: $input) { id version status value } }`;
const PUBLISH = gql`mutation PublishConfiguration($key: ConfigurationPolicyKey!, $version: Int!, $reason: String) { publishConfigurationPolicy(key: $key, version: $version, reason: $reason) { id version status publishedAt } }`;
const AUDIT = gql`query ConfigurationAudit($limit: Int!) { configurationAuditEvents(limit: $limit) { id actorId action reason createdAt } }`;

export function ConfigurationManagementView({ policyKey, title }: { policyKey?: string; title?: string }) {
  const { data, loading, error } = useQuery(POLICIES, { fetchPolicy: 'cache-and-network' });
  const { data: auditData } = useQuery(AUDIT, { variables: { limit: 40 } });
  const [saveDraft, saveState] = useMutation(SAVE_DRAFT, { refetchQueries: [{ query: POLICIES }] });
  const [publish, publishState] = useMutation(PUBLISH, { refetchQueries: [{ query: POLICIES }, { query: AUDIT, variables: { limit: 40 } }] });
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [json, setJson] = useState('{}');
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const policies = useMemo(() => (data?.configurationPolicies ?? []).filter((policy: any) => !policyKey || policy.key === policyKey), [data, policyKey]);
  const selected = useMemo(() => policies.find((policy: any) => policy.key === selectedKey) ?? policies[0], [policies, selectedKey]);
  const selectPolicy = (policy: any) => { setSelectedKey(policy.key); const latest = policy.versions[0]?.value ?? {}; setJson(JSON.stringify(latest, null, 2)); setMessage(null); };
  useEffect(() => {
    setJson(JSON.stringify(selected?.versions[0]?.value ?? {}, null, 2));
    setReason('');
    setMessage(null);
  }, [selected?.id, selected?.versions[0]?.id]);
  if (loading && !policies.length) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;
  return <Box sx={{ maxWidth: 1200, mx: 'auto', py: 3 }}><Typography variant="h4" fontWeight={800}>{title ?? 'Configuration and policies'}</Typography><Typography color="text.secondary" sx={{ mb: 3 }}>Create drafts, publish controlled policy changes, and review the audit trail.</Typography>{error && <Alert severity="error" sx={{ mb: 2 }}>{error.message}</Alert>}{message && <Alert severity="info" sx={{ mb: 2 }}>{message}</Alert>}<Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="stretch">{!policyKey && <Card variant="outlined" sx={{ width: { md: 330 }, p: 1.5, flexShrink: 0 }}><Typography fontWeight={800} sx={{ p: 1 }}>Policy catalogue</Typography><Stack spacing={.5}>{policies.map((policy: any) => <Button key={policy.key} onClick={() => selectPolicy(policy)} variant={selected?.key === policy.key ? 'contained' : 'text'} sx={{ justifyContent: 'flex-start', textTransform: 'none', textAlign: 'left', p: 1.25 }}><Box><Typography fontWeight={700}>{policy.key}</Typography><Typography variant="caption" sx={{ opacity: .75 }}>{policy.description}</Typography></Box></Button>)}</Stack></Card>}<Card variant="outlined" sx={{ p: 2.5, flex: 1, minWidth: 0 }}><Typography variant="h6" fontWeight={800}>{selected?.key ?? 'Select a policy'}</Typography><Typography color="text.secondary" sx={{ mb: 2 }}>{selected?.description}</Typography><TextField fullWidth multiline minRows={12} label="Draft JSON" value={json} onChange={(e) => setJson(e.target.value)} sx={{ '& textarea': { fontFamily: 'monospace', fontSize: 13 } }} /><TextField fullWidth label="Change reason" value={reason} onChange={(e) => setReason(e.target.value)} sx={{ mt: 2 }} /><Stack direction="row" spacing={1} sx={{ mt: 2 }}><Button variant="contained" disabled={!selected || saveState.loading} onClick={async () => { try { const value = JSON.parse(json); await saveDraft({ variables: { input: { key: selected.key, value, reason: reason || undefined } } }); setMessage('Draft saved.'); } catch (e) { setMessage(e instanceof Error ? e.message : 'Draft JSON is invalid.'); } }}>Save draft</Button>{selected?.versions?.[0]?.status === 'DRAFT' && <Button variant="outlined" disabled={publishState.loading} onClick={async () => { await publish({ variables: { key: selected.key, version: selected.versions[0].version, reason: reason || undefined } }); setMessage('Policy published.'); }}>Publish latest draft</Button>}</Stack><Divider sx={{ my: 3 }} /><Typography fontWeight={800} sx={{ mb: 1 }}>Version history</Typography><Stack spacing={1}>{(selected?.versions ?? []).map((version: any) => <Stack key={version.id} direction="row" justifyContent="space-between" alignItems="center"><Typography>v{version.version}</Typography><Chip size="small" label={version.status} color={version.status === 'PUBLISHED' ? 'success' : 'default'} /><Typography variant="caption" color="text.secondary">{version.publishedAt ? new Date(version.publishedAt).toLocaleString() : 'Not published'}</Typography></Stack>)}</Stack></Card></Stack><Card variant="outlined" sx={{ p: 2.5, mt: 2 }}><Typography variant="h6" fontWeight={800}>Recent audit events</Typography><Stack spacing={1} sx={{ mt: 1 }}>{(auditData?.configurationAuditEvents ?? []).map((event: any) => <Stack key={event.id} direction="row" justifyContent="space-between"><Typography>{event.action}</Typography><Typography variant="caption" color="text.secondary">{event.reason || '—'} · {new Date(event.createdAt).toLocaleString()}</Typography></Stack>)}</Stack></Card></Box>;
}
