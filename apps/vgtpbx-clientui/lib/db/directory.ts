import prisma from '@vgtpbx/db'
import type { pbx_extensions } from '@vgtpbx/db/types'

/**
 * Extension returned to the FreeSWITCH directory handler, with the SIP domain
 * it belongs to.
 */
export type DirectoryExtension = pbx_extensions & {
  domain_name: string
  /**
   * Not columns of pbx_extensions. The directory handler checks them, but they
   * are never set, so those branches are skipped (as before VGT-67).
   */
  dialstring?: string | null
  extension_type?: string | null
}

/**
 * Finds an enabled extension by its number in the organization whose SIP domain
 * (`pbx_domains.name`) is `domain`, for the FreeSWITCH directory lookup
 * (`101@acme.app.ternsecure.com`). FreeSWITCH code finds the organization by
 * the SIP domain, never by `portalName` (VGT-14). Returns `null` when the
 * domain is unknown or disabled, or the extension does not exist or is
 * disabled.
 */
export async function getDirectoryExtension(
  extensionNumber: string,
  domain: string,
): Promise<DirectoryExtension | null> {
  const extension = await prisma.pbx_extensions.findFirst({
    where: {
      extension: extensionNumber,
      disabled: false,
      pbx_domains: { name: domain, disabled: false },
    },
    include: { pbx_domains: { select: { name: true } } },
  })

  if (!extension || !extension.pbx_domains) {
    return null
  }

  const { pbx_domains, ...row } = extension
  return { ...row, domain_name: pbx_domains.name }
}
