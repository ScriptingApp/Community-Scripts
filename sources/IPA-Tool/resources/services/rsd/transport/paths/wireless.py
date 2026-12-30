from ..tunnel.openssl import accelerated_checksum, open_connection
from ..tunnel.session import MAX_MTU, Tunnel, checksum


async def connect_remote_tunnel(host, port, key):
    packet_checksum = accelerated_checksum(checksum, MAX_MTU)
    reader, writer = await open_connection(host, port, key)
    return await Tunnel.from_connection(reader, writer, packet_checksum)
