import hashlib

def calculate_file_hash(file_obj):
    """
    Calculate SHA256 hash of a file object.
    """
    sha256_hash = hashlib.sha256()
    for byte_block in iter(lambda: file_obj.read(4096), b""):
        sha256_hash.update(byte_block)
    file_obj.seek(0)  # Reset file pointer
    return sha256_hash.hexdigest()
